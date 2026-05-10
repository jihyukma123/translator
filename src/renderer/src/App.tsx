import { useCallback, useEffect, useRef, useState } from 'react';
import { startMic, MicSession } from './audio';
import { LevelMeter } from './LevelMeter';

type Status = 'idle' | 'connecting' | 'live' | 'error';

interface Line {
  id: number;
  source: string;
  target: string;
  sourceDone: boolean;
  targetDone: boolean;
}

interface MicDiagnostics {
  permission: string;
  audioInputs: number;
  audioOutputs: number;
  deviceLabelsVisible: boolean;
  secureContext: boolean;
  platform: string;
  permissionTrace: string;
}

interface AppInfo {
  version: string;
  platform: string;
  packaged: boolean;
}

let lineIdSeq = 1;
const SOURCE_TRANSCRIPT_PREF_KEY = 'translator.showSourceTranscript';

export function App() {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [errorReport, setErrorReport] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [hasMic, setHasMic] = useState(false);
  const [showSourceTranscript, setShowSourceTranscript] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(SOURCE_TRANSCRIPT_PREF_KEY);
    return saved === null ? true : saved === 'true';
  });
  const micRef = useRef<MicSession | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getLevels = useCallback((): number[] => {
    return micRef.current ? micRef.current.getLevels(14) : [];
  }, []);

  useEffect(() => {
    window.translator.getAppInfo().then(setAppInfo);
    window.translator.hasApiKey().then(setHasKey);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      SOURCE_TRANSCRIPT_PREF_KEY,
      String(showSourceTranscript)
    );
  }, [showSourceTranscript]);

  useEffect(() => {
    // The translation API only emits incremental delta events with no
    // explicit "done" event per utterance. We commit a row after a short
    // silence (no deltas of either type for SILENCE_MS).
    const SILENCE_MS = 1500;
    let silenceTimer: number | null = null;

    const scheduleCommit = () => {
      if (silenceTimer !== null) window.clearTimeout(silenceTimer);
      silenceTimer = window.setTimeout(() => {
        setLines((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.sourceDone && last.targetDone) return prev;
          return [
            ...prev.slice(0, -1),
            { ...last, sourceDone: true, targetDone: true },
          ];
        });
      }, SILENCE_MS);
    };

    const appendDelta = (
      kind: 'source' | 'target',
      delta: string
    ) => {
      setLines((prev) => {
        const last = prev[prev.length - 1];
        const isFinished = last && last.sourceDone && last.targetDone;
        if (!last || isFinished) {
          const fresh: Line = {
            id: lineIdSeq++,
            source: kind === 'source' ? delta : '',
            target: kind === 'target' ? delta : '',
            sourceDone: false,
            targetDone: false,
          };
          return [...prev, fresh];
        }
        const updated: Line = {
          ...last,
          [kind]: last[kind] + delta,
        };
        return [...prev.slice(0, -1), updated];
      });
      scheduleCommit();
    };

    const offs = [
      window.translator.onOpen(() => {
        setStatus('live');
        setError(null);
      }),
      window.translator.onClose(() => {
        setStatus('idle');
      }),
      window.translator.onError(({ message }) => {
        setError(message);
        setErrorReport(message);
        setStatus('error');
      }),
      window.translator.onSourceDelta(({ delta }) => {
        appendDelta('source', delta);
      }),
      window.translator.onTargetDelta(({ delta }) => {
        appendDelta('target', delta);
      }),
    ];
    return () => {
      offs.forEach((off) => off());
      if (silenceTimer !== null) window.clearTimeout(silenceTimer);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSaveKey = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    try {
      await window.translator.setApiKey(trimmed);
      setHasKey(true);
      setKeyInput('');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleStart = async () => {
    setError(null);
    setErrorReport(null);
    setStatus('connecting');
    try {
      const micAccess = await window.translator.ensureMicrophoneAccess();
      if (!micAccess.ok) {
        throw new Error(getMicrophoneAccessMessage(micAccess.status));
      }
      const startStage = 'session:start';
      await window.translator.startSession('ko', showSourceTranscript);
      void startStage;
      const micStage = 'getUserMedia';
      const mic = await startMic((b64) => window.translator.appendAudio(b64));
      void micStage;
      micRef.current = mic;
      setHasMic(true);
    } catch (e) {
      const report = await buildStartErrorMessage(
        e,
        appInfo,
        wsLikelyOpen(status)
      );
      setError(report.summary);
      setErrorReport(report.full);
      setStatus('error');
      await window.translator.stopSession();
    }
  };

  const handleStop = async () => {
    if (micRef.current) {
      await micRef.current.stop();
      micRef.current = null;
    }
    setHasMic(false);
    await window.translator.stopSession();
    setStatus('idle');
  };

  const handleClear = () => setLines([]);
  const handleCopyError = async () => {
    if (!errorReport) return;
    try {
      await navigator.clipboard.writeText(errorReport);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = errorReport;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
  };
  const handleResetKey = async () => {
    // No explicit "clear" — user just overwrites by entering a new one.
    setHasKey(false);
  };

  if (hasKey === null) {
    return <div className="loading">불러오는 중…</div>;
  }

  if (!hasKey) {
    return (
      <div className="setup">
        <div className="setup-card">
          <h1>실시간 통역</h1>
          <p className="muted">
            OpenAI API 키를 입력하세요. 이 기기에 암호화되어 저장됩니다.
          </p>
          <input
            type="password"
            placeholder="sk-..."
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveKey()}
          />
          <button onClick={handleSaveKey} disabled={!keyInput.trim()}>
            키 저장
          </button>
          {error && <div className="error">{error}</div>}
        </div>
      </div>
    );
  }

  const running = status === 'live' || status === 'connecting';

  return (
    <div className="app">
      <header>
        <div className="title">
          <span className={`dot dot-${status}`} />
          <span className="brand">
            영어 <span className="arrow">→</span> 한국어
          </span>
          <LevelMeter getLevels={hasMic ? getLevels : null} active={hasMic} />
        </div>
        <div className="actions">
          {!running ? (
            <button className="primary" onClick={handleStart}>
              시작
            </button>
          ) : (
            <button className="danger" onClick={handleStop}>
              중지
            </button>
          )}
          <button onClick={handleClear} disabled={lines.length === 0}>
            비우기
          </button>
          <button className="ghost" onClick={handleResetKey}>
            키 변경
          </button>
        </div>
      </header>

      <div className="session-options">
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showSourceTranscript}
            onChange={(e) => setShowSourceTranscript(e.target.checked)}
            disabled={running}
          />
          <span>영어 원문 표시</span>
          <span className="option-note">(원문 표시는 추가 API 비용이 발생합니다.)</span>
        </label>
      </div>

      {error && (
        <div className="error banner">
          <div className="banner-head">
            <span>{error}</span>
            <button onClick={handleCopyError}>오류 복사</button>
          </div>
          {errorReport && (
            <textarea
              className="error-report"
              readOnly
              value={errorReport}
            />
          )}
        </div>
      )}

      <div
        className={`column-headers${
          showSourceTranscript ? '' : ' column-headers-single'
        }`}
      >
        {showSourceTranscript && (
          <div className="col-label">
            <span className="col-num">01</span>
            <span>원문</span>
            <span className="col-tag">EN</span>
          </div>
        )}
        <div className="col-label">
          <span className="col-num">{showSourceTranscript ? '02' : '01'}</span>
          <span>번역</span>
          <span className="col-tag">KO</span>
        </div>
      </div>

      <div className="transcript" ref={scrollRef}>
        {lines.length === 0 ? (
          <div className="empty muted">
            {status === 'connecting' || status === 'live' ? (
              <span className="pending">번역 중<span className="dots" /></span>
            ) : (
              <span className="hint">시작 버튼을 누르고 영어로 말해보세요.</span>
            )}
          </div>
        ) : (
          <ol className="rows">
            {lines.map((l, idx) => (
              <li
                className={`row${showSourceTranscript ? '' : ' row-single'}${
                  idx === lines.length - 1 ? ' row-latest' : ''
                }`}
                key={l.id}
              >
                <span className="row-index">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {showSourceTranscript && (
                  <div className="src">{l.source || '…'}</div>
                )}
                <div className="tgt">{l.target || '…'}</div>
              </li>
            ))}
          </ol>
        )}
      </div>

    </div>
  );
}

function wsLikelyOpen(status: Status) {
  return status === 'live' || status === 'connecting';
}

function getMicrophoneAccessMessage(status: string) {
  if (status === 'denied' || status === 'restricted') {
    return '마이크 접근이 차단되었습니다. macOS 시스템 설정 > 개인정보 보호 및 보안 > 마이크에서 Live Translator를 허용한 뒤 앱을 다시 실행하세요.';
  }
  if (status === 'not-determined') {
    return '마이크 권한 요청이 완료되지 않았습니다. 권한 팝업에서 허용한 뒤 다시 시도하세요.';
  }
  return `마이크 권한을 사용할 수 없습니다. 현재 상태: ${status}`;
}

async function buildStartErrorMessage(
  error: unknown,
  appInfo: AppInfo | null,
  sessionAttempted: boolean
) {
  const diagnostics = await collectMicDiagnostics();
  const message = error instanceof Error ? error.message : String(error);
  const name =
    typeof DOMException !== 'undefined' && error instanceof DOMException
      ? error.name
      : error instanceof Error
        ? error.name
        : 'UnknownError';
  const reason = describeMicFailure(name, message, diagnostics);
  const summary = `마이크를 시작하지 못했습니다. ${reason}`;
  const lines = [
    summary,
    `앱버전: ${appInfo?.version ?? 'unknown'}`,
    `패키징: ${appInfo?.packaged ? 'packaged' : 'dev'}`,
    `앱플랫폼: ${appInfo?.platform ?? 'unknown'}`,
    `오류: ${name}`,
    `권한: ${diagnostics.permission}`,
    `입력장치: ${diagnostics.audioInputs}개`,
    `출력장치: ${diagnostics.audioOutputs}개`,
    `장치라벨표시: ${diagnostics.deviceLabelsVisible ? 'yes' : 'no'}`,
    `보안컨텍스트: ${diagnostics.secureContext ? 'yes' : 'no'}`,
    `브라우저플랫폼: ${diagnostics.platform}`,
    `Electron권한: ${diagnostics.permissionTrace}`,
    `세션시작시도: ${sessionAttempted ? 'yes' : 'no'}`,
  ];
  if (message) lines.push(`원본오류: ${message}`);
  return {
    summary,
    full: lines.join('\n'),
  };
}

async function collectMicDiagnostics(): Promise<MicDiagnostics> {
  const permission = await getPermissionState();
  const devices = await getMediaDevices();
  const audioInputs = devices.filter((d) => d.kind === 'audioinput');
  const audioOutputs = devices.filter((d) => d.kind === 'audiooutput');
  return {
    permission,
    audioInputs: audioInputs.length,
    audioOutputs: audioOutputs.length,
    deviceLabelsVisible: devices.some((d) => d.label.trim().length > 0),
    secureContext: window.isSecureContext,
    platform: detectPlatform(),
    permissionTrace: await getPermissionTraceSummary(),
  };
}

async function getPermissionState() {
  try {
    if (!('permissions' in navigator) || !navigator.permissions?.query) {
      return 'unknown';
    }
    const status = await navigator.permissions.query({
      // Chromium exposes microphone through the Permissions API.
      name: 'microphone' as PermissionName,
    });
    return status.state;
  } catch {
    return 'unknown';
  }
}

async function getMediaDevices() {
  try {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    return await navigator.mediaDevices.enumerateDevices();
  } catch {
    return [];
  }
}

async function getPermissionTraceSummary() {
  try {
    const trace = await window.translator.getMicrophonePermissionTrace();
    if (!trace) return 'none';
    return [
      `${trace.stage}:${trace.allowed ? 'allow' : 'deny'}`,
      `perm=${trace.permission}`,
      `media=${trace.mediaType ?? 'unknown'}`,
      `origin=${trace.origin ?? 'n/a'}`,
      `url=${trace.requestingUrl ?? 'n/a'}`,
    ].join('|');
  } catch {
    return 'unavailable';
  }
}

function describeMicFailure(
  name: string,
  message: string,
  diagnostics: MicDiagnostics
) {
  if (message.startsWith('MicStageFailed')) {
    return '마이크 초기화 중 특정 단계에서 실패했습니다.';
  }
  if (message.startsWith('MicrophoneOpenFailed')) {
    return '마이크 열기 시도를 여러 방식으로 진행했지만 모두 실패했습니다.';
  }
  if (name === 'NotAllowedError' || message.includes('Permission denied')) {
    if (diagnostics.permission === 'denied') {
      return `${diagnostics.platform}에서 이 앱의 마이크 권한이 거부된 상태입니다.`;
    }
    return `${diagnostics.platform} 또는 브라우저 계층에서 마이크 접근이 차단되었습니다.`;
  }
  if (name === 'NotFoundError' || message.includes('Requested device not found')) {
    return '사용 가능한 마이크 입력 장치를 찾지 못했습니다.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return '마이크 장치가 다른 앱에 점유되었거나 OS 레벨에서 읽을 수 없습니다.';
  }
  if (name === 'AbortError' || message.includes('The user aborted a request')) {
    return '마이크 초기화가 중간에 중단되었습니다. 장치 드라이버나 OS 권한 처리 문제일 수 있습니다.';
  }
  if (name === 'SecurityError') {
    return '보안 컨텍스트 문제로 마이크 접근이 차단되었습니다.';
  }
  if (name === 'TypeError') {
    return '이 환경에서 mediaDevices API를 사용할 수 없습니다.';
  }
  if (diagnostics.audioInputs === 0) {
    return '시스템에서 감지된 마이크 입력 장치가 없습니다.';
  }
  return '마이크 시작 중 알 수 없는 오류가 발생했습니다.';
}

function detectPlatform() {
  if (navigator.userAgent.includes('Windows')) return 'Windows';
  if (navigator.userAgent.includes('Mac OS X')) return 'macOS';
  if (navigator.userAgent.includes('Linux')) return 'Linux';
  return 'Unknown';
}
