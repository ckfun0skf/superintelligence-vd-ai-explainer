// Spoken-word cues for this short (same lookup rules as the shared engine, bound to this narration).
import { WORDS } from './timing-data.js';
const norm = w => w.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9']/g, '');
const N = WORDS.map(w => norm(w[0]));
/** Start time of the first word of `phrase`, first occurrence at or after `after` seconds. */
export function at(phrase, after = 0, end = false) {
  const q = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i <= N.length - q.length; i++) {
    if (WORDS[i][1] >= after && q.every((w, j) => N[i + j] === w)) return end ? WORDS[i + q.length - 1][2] : WORDS[i][1];
  }
  throw new Error(`Cue phrase not found: "${phrase}" after ${after}`);
}
export { WORDS };
