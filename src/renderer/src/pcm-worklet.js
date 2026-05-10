// AudioWorklet: receives mono Float32 audio (already at 24kHz via AudioContext
// sampleRate) and emits Int16 PCM frames in ~100ms chunks.

class PCMEncoder extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frameSize = 2400; // 100ms at 24kHz
    this.buffer = new Float32Array(this.frameSize);
    this.fill = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;
    const channel = input[0];
    if (!channel) return true;

    let read = 0;
    while (read < channel.length) {
      const room = this.frameSize - this.fill;
      const take = Math.min(room, channel.length - read);
      this.buffer.set(channel.subarray(read, read + take), this.fill);
      this.fill += take;
      read += take;

      if (this.fill === this.frameSize) {
        const pcm = new Int16Array(this.frameSize);
        for (let i = 0; i < this.frameSize; i++) {
          const s = Math.max(-1, Math.min(1, this.buffer[i]));
          pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        this.port.postMessage(pcm.buffer, [pcm.buffer]);
        this.fill = 0;
      }
    }
    return true;
  }
}

registerProcessor('pcm-encoder', PCMEncoder);
