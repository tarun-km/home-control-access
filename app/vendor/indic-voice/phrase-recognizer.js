// Personal phrase recogniser for atypical speech (dysarthria, ALS, cerebral
// palsy). The user teaches it each phrase with a few recordings in their own
// voice; it then matches new speech against those examples with dynamic time
// warping. It works in any language and accent because it never assumes a
// "typical" voice, and it runs fully offline.
//
// This is the speaker-dependent template approach that has long been used for
// dysarthric isolated-word recognition. It suits a small vocabulary (tens of
// phrases), not open dictation.

import { featuresFor } from './features.js';
import { dtwDistance } from './dtw.js';

export class PhraseRecognizer {
  constructor() {
    /** @type {Map<string, Float32Array[][]>} phraseId → feature sequences */
    this.templates = new Map();
    this.threshold = Infinity;
  }

  /** Add one example recording for a phrase. */
  addExample(phraseId, samples, rate) {
    const f = featuresFor(samples, rate);
    if (f.length < 5) return false;
    if (!this.templates.has(phraseId)) this.templates.set(phraseId, []);
    this.templates.get(phraseId).push(f);
    this.calibrate();
    return true;
  }

  removePhrase(phraseId) {
    this.templates.delete(phraseId);
    this.calibrate();
  }

  examples(phraseId) {
    return this.templates.get(phraseId)?.length ?? 0;
  }

  /**
   * Rejection threshold from the user's own consistency: how far each example
   * is from the nearest other example of the same phrase. New speech further
   * than this from every phrase is reported as "not sure".
   */
  calibrate() {
    const within = [];
    for (const list of this.templates.values()) {
      for (let i = 0; i < list.length; i++) {
        let best = Infinity;
        for (let j = 0; j < list.length; j++) {
          if (i !== j) best = Math.min(best, dtwDistance(list[i], list[j]));
        }
        if (Number.isFinite(best)) within.push(best);
      }
    }
    if (within.length < 2) {
      this.threshold = Infinity;
      return;
    }
    const mean = within.reduce((a, b) => a + b, 0) / within.length;
    const sd = Math.sqrt(within.reduce((a, b) => a + (b - mean) ** 2, 0) / within.length);
    this.threshold = mean + 2.5 * sd + mean * 0.25;
  }

  /** Score features against every phrase (best two templates per phrase). */
  rank(features) {
    const scores = [];
    for (const [phraseId, list] of this.templates) {
      const d = list.map((t) => dtwDistance(features, t)).sort((a, b) => a - b);
      const score = d.length > 1 ? (d[0] * 2 + d[1]) / 3 : d[0];
      scores.push({ phraseId, distance: score });
    }
    return scores.sort((a, b) => a.distance - b.distance);
  }

  /**
   * @returns {{phraseId:string|null, distance:number, confidence:number, ranked:{phraseId:string,distance:number}[]}}
   */
  recognise(samples, rate) {
    const features = featuresFor(samples, rate);
    if (features.length < 5 || this.templates.size === 0) {
      return { phraseId: null, distance: Infinity, confidence: 0, ranked: [] };
    }
    const ranked = this.rank(features);
    const best = ranked[0];
    const second = ranked[1];
    const margin = second ? 1 - best.distance / second.distance : 1;
    const confidence = Math.max(0, Math.min(1, margin * 2.5));
    const accepted = best.distance <= this.threshold;
    return { phraseId: accepted ? best.phraseId : null, distance: best.distance, confidence, ranked };
  }

  /** Compact JSON for local storage. */
  toJSON() {
    const out = {};
    for (const [id, list] of this.templates) {
      out[id] = list.map((seq) => seq.map((v) => Array.from(v, (x) => Math.round(x * 1000) / 1000)));
    }
    return { version: 1, templates: out };
  }

  static fromJSON(json) {
    const r = new PhraseRecognizer();
    for (const [id, list] of Object.entries(json?.templates ?? {})) {
      r.templates.set(id, list.map((seq) => seq.map((v) => Float32Array.from(v))));
    }
    r.calibrate();
    return r;
  }
}
