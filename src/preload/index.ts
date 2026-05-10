import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

type Listener<T = any> = (payload: T) => void;

function on<T>(channel: string, listener: Listener<T>) {
  const wrapped = (_e: IpcRendererEvent, payload: T) => listener(payload);
  ipcRenderer.on(channel, wrapped);
  return () => ipcRenderer.off(channel, wrapped);
}

const api = {
  getAppInfo: (): Promise<{
    version: string;
    platform: string;
    packaged: boolean;
  }> => ipcRenderer.invoke('app:get-info'),
  hasApiKey: (): Promise<boolean> => ipcRenderer.invoke('apikey:has'),
  setApiKey: (key: string): Promise<boolean> =>
    ipcRenderer.invoke('apikey:set', key),
  ensureMicrophoneAccess: (): Promise<{ ok: boolean; status: string }> =>
    ipcRenderer.invoke('microphone:ensure-access'),
  getMicrophonePermissionTrace: (): Promise<{
    stage: 'check' | 'request';
    permission: string;
    mediaType?: string;
    origin?: string;
    requestingUrl?: string;
    allowed: boolean;
  } | null> => ipcRenderer.invoke('microphone:get-permission-trace'),
  startSession: (
    targetLang: string,
    sourceTranscriptEnabled: boolean
  ): Promise<boolean> =>
    ipcRenderer.invoke('session:start', targetLang, sourceTranscriptEnabled),
  stopSession: (): Promise<boolean> => ipcRenderer.invoke('session:stop'),
  appendAudio: (base64Pcm16: string) =>
    ipcRenderer.send('audio:append', base64Pcm16),

  onOpen: (cb: Listener<void>) => on<void>('session:open', cb),
  onClose: (cb: Listener<{ code: number; reason: string }>) =>
    on('session:close', cb),
  onError: (cb: Listener<{ message: string }>) => on('session:error', cb),
  onSourceDelta: (cb: Listener<{ delta: string }>) =>
    on('transcript:source-delta', cb),
  onTargetDelta: (cb: Listener<{ delta: string }>) =>
    on('transcript:target-delta', cb),
};

contextBridge.exposeInMainWorld('translator', api);

export type TranslatorApi = typeof api;
