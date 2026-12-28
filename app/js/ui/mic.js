// Records one phrase. Waits longer than most assistants before deciding the person has finished,
// because slow or broken speech has long gaps. Only sound features are kept; the recording is thrown away.

const QUIET_SECONDS = 1.6;
const MAX_SECONDS = 9;

export const micAvailable = () => !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);

/** @returns {Promise<{samples:Float32Array, rate:number, spoke:boolean}>} */
export async function record({ onReady, onLevel, signal }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true, channelCount: 1 } });
  const ctx = new AudioContext();
  const close = () => { stream.getTracks().forEach((t) => t.stop()); ctx.close(); };
  try {
    await ctx.audioWorklet.addModule(new URL('../../vendor/indic-voice/capture-worklet.js', import.meta.url));
    const node = new AudioWorkletNode(ctx, 'capture');
    const chunks = [];
    let ready = false;
    let spoke = false;
    let quiet = 0;
    let total = 0;
    let floor = 0.01;
    await new Promise((resolve) => {
      signal.addEventListener('abort', resolve, { once: true });
      if (signal.aborted) resolve();
      setTimeout(resolve, (MAX_SECONDS + 6) * 1000); // In case the sound system stalls.
      node.port.onmessage = ({ data }) => {
        if (!ready) { ready = true; onReady(); }
        chunks.push(data);
        const seconds = data.length / ctx.sampleRate;
        total += seconds;
        const rms = Math.sqrt(data.reduce((s, v) => s + v * v, 0) / data.length);
        onLevel(Math.min(1, rms * 7));
        if (chunks.length < 6) floor = Math.max(0.003, (floor + rms) / 2);
        if (rms > Math.max(floor * 2.5, 0.012)) { spoke = true; quiet = 0; } else if (spoke) quiet += seconds;
        if (quiet > QUIET_SECONDS || total > MAX_SECONDS) resolve();
      };
      ctx.createMediaStreamSource(stream).connect(node);
      node.connect(ctx.destination);
    });
    node.port.onmessage = null;
    const samples = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
    chunks.reduce((at, c) => { samples.set(c, at); return at + c.length; }, 0);
    return { samples, rate: ctx.sampleRate, spoke };
  } finally {
    close();
  }
}
