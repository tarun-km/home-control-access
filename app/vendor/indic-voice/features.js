// Audio features for the personal phrase recogniser: resampling, silence
// trimming and MFCCs (mel-frequency cepstral coefficients) with deltas.
// Plain JavaScript; a 2-second clip takes a few milliseconds.

export const FEATURE_RATE = 16000;

/** Linear resampling with a moving-average low-pass when downsampling. */
export function resample(samples, fromRate, toRate = FEATURE_RATE) {
  if (fromRate === toRate) return Float32Array.from(samples);
  let src = samples;
  if (toRate < fromRate) {
    const k = Math.max(1, Math.round(fromRate / toRate));
    const smoothed = new Float32Array(samples.length);
    let acc = 0;
    for (let i = 0; i < samples.length; i++) {
      acc += samples[i];
      if (i >= k) acc -= samples[i - k];
      smoothed[i] = acc / Math.min(i + 1, k);
    }
    src = smoothed;
  }
  const ratio = fromRate / toRate;
  const out = new Float32Array(Math.floor(src.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const x = i * ratio;
    const x0 = Math.floor(x);
    const x1 = Math.min(src.length - 1, x0 + 1);
    const f = x - x0;
    out[i] = src[x0] * (1 - f) + src[x1] * f;
  }
  return out;
}

/** Root-mean-square level per frame. */
export function frameEnergies(samples, frame = 400, hop = 160) {
  const out = [];
  for (let start = 0; start + frame <= samples.length; start += hop) {
    let s = 0;
    for (let i = start; i < start + frame; i++) s += samples[i] * samples[i];
    out.push(Math.sqrt(s / frame));
  }
  return out;
}

/**
 * Cut leading and trailing silence. Returns the original samples if the clip
 * is too short or has no clear speech.
 */
export function trimSilence(samples, rate = FEATURE_RATE) {
  const frame = Math.round(rate * 0.025);
  const hop = Math.round(rate * 0.01);
  const e = frameEnergies(samples, frame, hop);
  if (e.length < 5) return samples;
  const sorted = [...e].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.1)];
  const peak = sorted[sorted.length - 1];
  const threshold = Math.max(floor * 2, peak * 0.06, 1e-4);
  let first = e.findIndex((v) => v > threshold);
  let last = e.length - 1 - [...e].reverse().findIndex((v) => v > threshold);
  if (first < 0 || last <= first) return samples;
  first = Math.max(0, first - 3);
  last = Math.min(e.length - 1, last + 3);
  return samples.slice(first * hop, Math.min(samples.length, last * hop + frame));
}

/** Peak level 0..1 and an estimate of the noise floor, for the mic check. */
export function levels(samples) {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const e = frameEnergies(samples);
  const sorted = [...e].sort((a, b) => a - b);
  const noise = sorted.length ? sorted[Math.floor(sorted.length * 0.1)] : 0;
  const speech = sorted.length ? sorted[Math.floor(sorted.length * 0.9)] : 0;
  const snrDb = noise > 0 ? 20 * Math.log10(speech / noise) : null;
  return { peak, noise, speech, snrDb };
}

// In-place iterative radix-2 FFT.
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k];
        const ai = im[i + k];
        const br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ar + br;
        im[i + k] = ai + bi;
        re[i + k + len / 2] = ar - br;
        im[i + k + len / 2] = ai - bi;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

const melFrom = (hz) => 2595 * Math.log10(1 + hz / 700);
const hzFrom = (mel) => 700 * (10 ** (mel / 2595) - 1);

const filterCache = new Map();
function melFilters(nfft, rate, count, low = 60, high = 7600) {
  const key = `${nfft}|${rate}|${count}`;
  if (filterCache.has(key)) return filterCache.get(key);
  const top = Math.min(high, rate / 2);
  const mels = [];
  for (let i = 0; i < count + 2; i++) mels.push(melFrom(low) + ((melFrom(top) - melFrom(low)) * i) / (count + 1));
  const bins = mels.map((m) => Math.floor(((nfft + 1) * hzFrom(m)) / rate));
  const filters = [];
  for (let m = 1; m <= count; m++) {
    const f = new Float32Array(nfft / 2 + 1);
    for (let k = bins[m - 1]; k < bins[m]; k++) f[k] = (k - bins[m - 1]) / Math.max(1, bins[m] - bins[m - 1]);
    for (let k = bins[m]; k < bins[m + 1]; k++) f[k] = (bins[m + 1] - k) / Math.max(1, bins[m + 1] - bins[m]);
    filters.push(f);
  }
  filterCache.set(key, filters);
  return filters;
}

/** Power per mel band and total energy for each 10 ms frame. */
function melSpectra(samples, rate, filters) {
  const frame = Math.round(rate * 0.025);
  const hop = Math.round(rate * 0.01);
  let nfft = 1;
  while (nfft < frame) nfft <<= 1;
  const bank = melFilters(nfft, rate, filters);
  const window = new Float32Array(frame);
  for (let i = 0; i < frame; i++) window[i] = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (frame - 1));

  const spectra = [];
  for (let start = 0; start + frame <= samples.length; start += hop) {
    const re = new Float64Array(nfft);
    const im = new Float64Array(nfft);
    let energy = 0;
    for (let i = 0; i < frame; i++) {
      const prev = start + i > 0 ? samples[start + i - 1] : 0;
      const v = (samples[start + i] - 0.97 * prev) * window[i];
      re[i] = v;
      energy += v * v;
    }
    fft(re, im);
    const mel = bank.map((f) => {
      let s = 0;
      for (let k = 0; k < f.length; k++) if (f[k] > 0) s += (f[k] * (re[k] * re[k] + im[k] * im[k])) / nfft;
      return s;
    });
    spectra.push({ mel, energy });
  }
  return spectra;
}

/**
 * Background noise per mel band: the average of the quietest tenth of the
 * frames of an untrimmed clip (the moments before and after speaking).
 */
export function noiseProfile(samples, rate = FEATURE_RATE, filters = 26) {
  const spectra = melSpectra(samples, rate, filters).sort((x, y) => x.energy - y.energy);
  const quiet = spectra.slice(0, Math.max(3, Math.round(spectra.length * 0.1)));
  if (!quiet.length) return null;
  return Float64Array.from({ length: filters }, (_, m) => quiet.reduce((n, f) => n + f.mel[m], 0) / quiet.length);
}

/**
 * MFCC + delta features, one vector per 10 ms frame, mean-normalised.
 * @param {Float32Array} samples mono audio at `rate`
 * @param {{coefficients?:number, filters?:number, noise?:Float64Array|null}} [options]
 *   noise: background to take away, from noiseProfile()
 * @returns {Float32Array[]}
 */
export function mfcc(samples, rate = FEATURE_RATE, { coefficients = 13, filters = 26, noise = null } = {}) {
  const spectra = melSpectra(samples, rate, filters);
  if (spectra.length === 0) return [];

  // Steady background noise (a fan, traffic) sits under every frame. Estimate
  // it per band from `noise` (the quiet around the speech) and take it away,
  // keeping a floor so silence does not turn into large negative logs.
  const loudest = Math.max(...spectra.map((f) => f.mel.reduce((a, b) => a + b, 0))) / filters;
  const frames = [];
  for (const { mel, energy } of spectra) {
    let kept = 0;
    let total = 0;
    const logMel = mel.map((v, m) => {
      const clean = Math.max(v - (noise ? noise[m] * 2 : 0), loudest * 0.03);
      kept += clean;
      total += v;
      return Math.log(clean + 1e-10);
    });
    const c = new Float32Array(coefficients);
    for (let n = 0; n < coefficients; n++) {
      let s = 0;
      for (let m = 0; m < filters; m++) s += logMel[m] * Math.cos((Math.PI * n * (m + 0.5)) / filters);
      c[n] = s;
    }
    c[0] = Math.log(energy * Math.min(1, kept / (total + 1e-12)) + 1e-10);
    frames.push(c);
  }
  // Cepstral mean normalisation removes the microphone and room colour.
  const mean = new Float32Array(coefficients);
  for (const f of frames) for (let i = 0; i < coefficients; i++) mean[i] += f[i] / frames.length;
  for (const f of frames) for (let i = 0; i < coefficients; i++) f[i] -= mean[i];

  // Deltas over ±2 frames.
  const out = frames.map((f, t) => {
    const v = new Float32Array(coefficients * 2);
    v.set(f, 0);
    for (let i = 0; i < coefficients; i++) {
      let num = 0;
      let den = 0;
      for (let d = 1; d <= 2; d++) {
        const a = frames[Math.min(frames.length - 1, t + d)][i];
        const b = frames[Math.max(0, t - d)][i];
        num += d * (a - b);
        den += 2 * d * d;
      }
      v[coefficients + i] = num / den;
    }
    return v;
  });
  return out;
}

/** Full pipeline: resample to 16 kHz, trim silence, MFCC. */
export function featuresFor(samples, rate) {
  const mono = resample(samples, rate, FEATURE_RATE);
  return mfcc(trimSilence(mono, FEATURE_RATE), FEATURE_RATE, { noise: noiseProfile(mono) });
}
