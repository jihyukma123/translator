import workletUrl from './pcm-worklet.js?url';

export interface MicSession {
  stop: () => Promise<void>;
  getLevels: (bars: number) => number[];
}

const MIC_CONSTRAINT_PROFILES: Array<{
  name: string;
  constraints: MediaStreamConstraints;
}> = [
  {
    name: 'preferred',
    constraints: {
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    },
  },
  {
    name: 'processed-default',
    constraints: {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    },
  },
  {
    name: 'basic-audio',
    constraints: {
      audio: true,
      video: false,
    },
  },
];

function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunk))
    );
  }
  return btoa(binary);
}

export async function startMic(
  onChunk: (base64: string) => void
): Promise<MicSession> {
  let stage = 'getUserMedia';
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let node: AudioWorkletNode | ScriptProcessorNode | null = null;
  let silent: GainNode | null = null;
  let analyser: AnalyserNode | null = null;

  try {
    stream = await openMicrophoneStream();

    stage = 'audioContext';
    ctx = await createAudioContext();

    stage = 'createMediaStreamSource';
    source = ctx.createMediaStreamSource(stream);

    stage = 'createEncoderNode';
    node = await createEncoderNode(ctx, onChunk);
    source.connect(node);

    stage = 'connectSilentSink';
    silent = ctx.createGain();
    silent.gain.value = 0;
    node.connect(silent).connect(ctx.destination);

    stage = 'createAnalyser';
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.75;
    source.connect(analyser);
    const freqData = new Uint8Array(analyser.frequencyBinCount);

    const getLevels = (bars: number): number[] => {
      analyser!.getByteFrequencyData(freqData);
      const usable = Math.floor(freqData.length * 0.6);
      const binsPerBar = Math.max(1, Math.floor(usable / bars));
      const out = new Array<number>(bars);
      for (let b = 0; b < bars; b++) {
        let sum = 0;
        const start = b * binsPerBar;
        const end = start + binsPerBar;
        for (let i = start; i < end; i++) sum += freqData[i];
        out[b] = sum / binsPerBar / 255;
      }
      return out;
    };

    return {
      getLevels,
      stop: async () => {
        try {
          analyser?.disconnect();
          node?.disconnect();
          source?.disconnect();
          silent?.disconnect();
        } catch {
          // ignore
        }
        stream?.getTracks().forEach((t) => t.stop());
        if (ctx && ctx.state !== 'closed') {
          await ctx.close();
        }
      },
    };
  } catch (error) {
    try {
      analyser?.disconnect();
      node?.disconnect();
      source?.disconnect();
      silent?.disconnect();
    } catch {
      // ignore
    }
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx && ctx.state !== 'closed') {
      await ctx.close().catch(() => undefined);
    }
    const err = error instanceof Error ? error : new Error(String(error));
    throw new Error(`MicStageFailed stage=${stage} name=${err.name} message=${err.message}`);
  }
}

async function openMicrophoneStream() {
  const failures: string[] = [];

  for (const profile of MIC_CONSTRAINT_PROFILES) {
    try {
      return await navigator.mediaDevices.getUserMedia(profile.constraints);
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      failures.push(`${profile.name}:${err.name}:${err.message}`);
    }
  }

  throw new Error(
    `MicrophoneOpenFailed ${failures.join(' | ')}`
  );
}

async function createAudioContext() {
  try {
    return new AudioContext({ sampleRate: 24000 });
  } catch (firstError) {
    try {
      return new AudioContext();
    } catch (secondError) {
      const first = firstError instanceof Error ? firstError.message : String(firstError);
      const second = secondError instanceof Error ? secondError.message : String(secondError);
      throw new Error(`AudioContextCreateFailed preferred=${first} fallback=${second}`);
    }
  }
}

async function createEncoderNode(
  ctx: AudioContext,
  onChunk: (base64: string) => void
) {
  try {
    await ctx.audioWorklet.addModule(workletUrl);
    const worklet = new AudioWorkletNode(ctx, 'pcm-encoder');
    worklet.port.onmessage = (e) => {
      onChunk(bufferToBase64(e.data as ArrayBuffer));
    };
    return worklet;
  } catch {
    return createScriptProcessorEncoder(ctx, onChunk);
  }
}

function createScriptProcessorEncoder(
  ctx: AudioContext,
  onChunk: (base64: string) => void
) {
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  let pending = new Float32Array(0);

  processor.onaudioprocess = (event) => {
    const input = event.inputBuffer.getChannelData(0);
    pending = concatFloat32(pending, input);

    const targetFrames = 2400;
    const targetRate = 24000;
    const requiredInputFrames = Math.ceil(
      targetFrames * (ctx.sampleRate / targetRate)
    );

    while (pending.length >= requiredInputFrames) {
      const slice = pending.slice(0, requiredInputFrames);
      pending = pending.slice(requiredInputFrames);
      const downsampled = downsampleTo24k(slice, ctx.sampleRate, targetFrames);
      onChunk(bufferToBase64(floatTo16BitPcm(downsampled).buffer));
    }
  };

  return processor;
}

function concatFloat32(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function downsampleTo24k(
  input: Float32Array,
  inputRate: number,
  targetFrames: number
) {
  if (inputRate === 24000 && input.length === targetFrames) return input;

  const output = new Float32Array(targetFrames);
  const ratio = inputRate / 24000;
  for (let i = 0; i < targetFrames; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < Math.max(start + 1, end); j++) {
      sum += input[j];
      count++;
    }
    output[i] = count > 0 ? sum / count : 0;
  }
  return output;
}

function floatTo16BitPcm(input: Float32Array) {
  const pcm = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return pcm;
}
