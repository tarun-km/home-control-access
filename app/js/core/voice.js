// Decides what to do with a phrase the person said. The matching itself is Indic Voice's recogniser.

import { PhraseRecognizer } from '../../vendor/indic-voice/phrase-recognizer.js';

export { PhraseRecognizer };
export const EXAMPLES_NEEDED = 3;
const CLEAR = 0.45; // How far ahead of the second phrase the best one must be, 0 to 1.

/**
 * @param {{phraseId:string|null, confidence:number, ranked:{phraseId:string}[]}} match
 * @returns {{kind:'run', id:string}|{kind:'ask', ids:string[]}|{kind:'none'}}
 *   Only a clear match runs at once. Anything else is shown as a short list to choose from.
 */
export function decide(match) {
  if (!match.ranked.length) return { kind: 'none' };
  // With one phrase taught there is nothing to compare with, so "clear" would mean nothing.
  if (match.phraseId && match.ranked.length > 1 && match.confidence >= CLEAR) return { kind: 'run', id: match.phraseId };
  return { kind: 'ask', ids: match.ranked.slice(0, 3).map((r) => r.phraseId) };
}
