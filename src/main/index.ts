import {
  app,
  BrowserWindow,
  ipcMain,
  safeStorage,
  shell,
  systemPreferences,
  session,
} from 'electron';
import { join } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import WebSocket from 'ws';

const REALTIME_URL =
  'wss://api.openai.com/v1/realtime/translations?model=gpt-realtime-translate';

let mainWindow: BrowserWindow | null = null;
let ws: WebSocket | null = null;
let microphoneAccessRequested = false;
let lastMediaPermissionTrace: {
  stage: 'check' | 'request';
  permission: string;
  mediaType?: string;
  origin?: string;
  requestingUrl?: string;
  allowed: boolean;
} | null = null;

function keyFile() {
  return join(app.getPath('userData'), 'apikey.bin');
}

function loadApiKey(): string | null {
  const file = keyFile();
  if (!existsSync(file)) return null;
  if (!safeStorage.isEncryptionAvailable()) return null;
  try {
    return safeStorage.decryptString(readFileSync(file));
  } catch {
    return null;
  }
}

function saveApiKey(key: string) {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error('Secure storage not available on this system');
  }
  writeFileSync(keyFile(), safeStorage.encryptString(key));
}

function send(channel: string, payload?: unknown) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function startSession(
  apiKey: string,
  targetLang: string,
  sourceTranscriptEnabled: boolean
) {
  if (ws) {
    try {
      ws.close();
    } catch {
      // ignore
    }
    ws = null;
  }

  const socket = new WebSocket(REALTIME_URL, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
  ws = socket;

  socket.on('open', () => {
    socket.send(
      JSON.stringify({
        type: 'session.update',
        session: {
          audio: {
            input: sourceTranscriptEnabled
              ? {
                  transcription: { model: 'gpt-realtime-whisper' },
                }
              : {},
            output: { language: targetLang },
          },
        },
      })
    );
    send('session:open');
  });

  socket.on('message', (data) => {
    let event: any;
    try {
      event = JSON.parse(data.toString());
    } catch {
      return;
    }
    switch (event.type) {
      case 'session.input_transcript.delta':
        send('transcript:source-delta', { delta: event.delta ?? '' });
        break;
      case 'session.output_transcript.delta':
        send('transcript:target-delta', { delta: event.delta ?? '' });
        break;
      case 'error':
        send('session:error', {
          message: event.error?.message ?? 'Unknown error',
        });
        break;
    }
  });

  socket.on('close', (code, reason) => {
    if (ws !== socket) return;
    ws = null;
    send('session:close', { code, reason: reason?.toString() ?? '' });
  });

  socket.on('error', (err) => {
    if (ws !== socket) return;
    send('session:error', { message: err.message });
  });
}

function stopSession() {
  if (ws) {
    const oldWs = ws;
    ws = null;
    try {
      oldWs.close();
    } catch {
      // ignore
    }
  }
}

function appendAudio(base64Pcm16: string) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(
    JSON.stringify({
      type: 'session.input_audio_buffer.append',
      audio: base64Pcm16,
    })
  );
}

function resolveIcon() {
  // In production (packaged), the icon is embedded by electron-builder via
  // build/icon.png and applied automatically. For dev runs we point
  // BrowserWindow at the source PNG so the dock/taskbar shows it too.
  if (app.isPackaged) return undefined;
  return join(app.getAppPath(), 'build', 'icon.png');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 880,
    height: 640,
    minWidth: 520,
    minHeight: 400,
    title: 'Live Translator',
    icon: resolveIcon(),
    backgroundColor: '#faf9f6',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

function isAppContentUrl(url: string) {
  if (!url) return false;
  return (
    url.startsWith('file://') ||
    url.startsWith('devtools://') ||
    url === 'about:blank' ||
    url.startsWith('http://localhost:') ||
    url.startsWith('http://127.0.0.1:')
  );
}

function isAllowedMediaRequest(
  permission: string,
  _mediaType: string | undefined,
  _origin: string | undefined,
  _requestingUrl: string | undefined,
  _webContentsUrl: string | undefined
) {
  return permission === 'media';
}

function configureMediaPermissions() {
  const ses = session.defaultSession;
  ses.setPermissionCheckHandler((wc, permission, origin, details) => {
    const allowed = isAllowedMediaRequest(
      permission,
      details.mediaType,
      origin,
      details.requestingUrl,
      wc?.getURL()
    );
    lastMediaPermissionTrace = {
      stage: 'check',
      permission,
      mediaType: details.mediaType,
      origin,
      requestingUrl: details.requestingUrl,
      allowed,
    };
    return allowed;
  });
  ses.setPermissionRequestHandler((wc, permission, callback, details) => {
    const allowed = isAllowedMediaRequest(
      permission,
      details.mediaType,
      details.securityOrigin,
      details.requestingUrl,
      wc?.getURL()
    );
    lastMediaPermissionTrace = {
      stage: 'request',
      permission,
      mediaType: details.mediaType,
      origin: details.securityOrigin,
      requestingUrl: details.requestingUrl,
      allowed,
    };
    callback(allowed);
  });
}

async function ensureMicrophoneAccess() {
  if (process.platform !== 'darwin') return { ok: true as const, status: 'granted' };

  const status = systemPreferences.getMediaAccessStatus('microphone');
  if (status === 'granted') return { ok: true as const, status };

  if (status === 'not-determined' && !microphoneAccessRequested) {
    microphoneAccessRequested = true;
    const granted = await systemPreferences.askForMediaAccess('microphone');
    const nextStatus = systemPreferences.getMediaAccessStatus('microphone');
    return { ok: granted, status: nextStatus };
  }

  return { ok: false as const, status };
}

app.whenReady().then(() => {
  configureMediaPermissions();

  ipcMain.handle('app:get-info', () => ({
    version: app.getVersion(),
    platform: process.platform,
    packaged: app.isPackaged,
  }));
  ipcMain.handle('apikey:has', () => loadApiKey() !== null);
  ipcMain.handle('apikey:set', (_e, key: string) => {
    saveApiKey(key.trim());
    return true;
  });
  ipcMain.handle('microphone:ensure-access', async () => {
    return ensureMicrophoneAccess();
  });
  ipcMain.handle('microphone:get-permission-trace', () => {
    return lastMediaPermissionTrace;
  });
  ipcMain.handle(
    'session:start',
    (_e, targetLang: string, sourceTranscriptEnabled = true) => {
    const key = loadApiKey();
    if (!key) throw new Error('API key not set');
    startSession(key, targetLang || 'ko', sourceTranscriptEnabled);
    return true;
    }
  );
  ipcMain.handle('session:stop', () => {
    stopSession();
    return true;
  });
  ipcMain.on('audio:append', (_e, base64: string) => {
    appendAudio(base64);
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  stopSession();
  if (process.platform !== 'darwin') app.quit();
});
