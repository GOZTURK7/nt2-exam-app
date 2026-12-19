// Converts a recording (webm/opus from Chrome, mp4/aac from iPhone) to the format the
// speech service takes: 16 kHz, mono, 16-bit PCM WAV. 32 KB per second, so a 2-minute
// answer is ~3.8 MB, under Vercel's 4.5 MB request limit.

export const WAV_RATE = 16000;

function decodeWith(ctx: BaseAudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    // Callback form for older Safari; newer browsers also return a promise.
    const p = ctx.decodeAudioData(data, resolve, (e) => reject(e ?? new Error('decode failed')));
    if (p && typeof p.catch === 'function') p.catch(reject);
  });
}

async function decode(data: ArrayBuffer): Promise<AudioBuffer> {
  // An OfflineAudioContext at 16 kHz decodes straight to 16 kHz. Some browsers refuse that
  // rate; then decode at the device rate and resample below. decodeAudioData takes the
  // buffer over, hence the copies.
  try {
    return await decodeWith(new OfflineAudioContext(1, 1, WAV_RATE), data.slice(0));
  } catch {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    try {
      return await decodeWith(ctx, data.slice(0));
    } finally {
      ctx.close().catch(() => undefined);
    }
  }
}

function downmix(audio: AudioBuffer): Float32Array {
  if (audio.numberOfChannels === 1) return audio.getChannelData(0).slice();
  const out = new Float32Array(audio.length);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const ch = audio.getChannelData(c);
    for (let i = 0; i < out.length; i++) out[i] += ch[i] / audio.numberOfChannels;
  }
  return out;
}

/** Averages each output sample's span of input samples (a simple low-pass for speech). */
function resample(input: Float32Array, from: number, to: number): Float32Array {
  const ratio = from / to;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = end > start ? sum / (end - start) : input[start] ?? 0;
  }
  return out;
}

function encodeWav(samples: Float32Array, rate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buffer);
  const str = (at: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); };
  str(0, 'RIFF');
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export async function toWav16kMono(blob: Blob): Promise<{ wav: Blob; durationSec: number }> {
  const audio = await decode(await blob.arrayBuffer());
  const mono = downmix(audio);
  const pcm = audio.sampleRate === WAV_RATE ? mono : resample(mono, audio.sampleRate, WAV_RATE);
  return { wav: encodeWav(pcm, WAV_RATE), durationSec: pcm.length / WAV_RATE };
}
