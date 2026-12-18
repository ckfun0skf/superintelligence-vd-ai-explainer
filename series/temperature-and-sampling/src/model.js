// The one fixed example score set behind every number in Deep Dive 04 (illustrative).
// Mirrors scripts/temperature-example-numbers.py exactly — change both together.
export const VOCAB = 201088;
export const TOP = [
  { label: 'mat', s: 5.0, color: '#5eead4' },
  { label: 'sofa', s: 3.9, color: '#7dd3fc' },
  { label: 'floor', s: 3.1, color: '#c084fc' },
  { label: 'rug', s: 2.5, color: '#fbbf24' },
];
export const OTHER = { label: 'everything else', color: '#64748b' };
// "Everything else": 201,084 tokens in three tiers [count, score]
export const TAIL = [[84, -3.0], [1000, -7.0], [200000, -11.5]];

/** Probabilities at temperature T: [mat, sofa, floor, rug, everything else]. T <= 0 → greedy. */
export function probs(T) {
  if (T <= 0.001) return [1, 0, 0, 0, 0];
  const w = TOP.map(t => Math.exp(t.s / T));
  const tail = TAIL.reduce((a, [c, s]) => a + c * Math.exp(s / T), 0);
  const z = w.reduce((a, b) => a + b, 0) + tail;
  return [...w.map(x => x / z), tail / z];
}

/** Keep the most likely tokens until their total reaches p; returns renormalised [..5] (0 for dropped). */
export function topP(pr, p) {
  const order = pr.slice(0, 4).map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const keep = new Array(5).fill(0);
  let tot = 0;
  for (const [v, i] of order) { keep[i] = v; tot += v; if (tot >= p) break; }
  return keep.map(v => v / tot);
}

/** Deterministic "random" in [0,1) for spin n (no Math.random anywhere). */
export const rnd = n => { const x = Math.sin(n * 91.345 + 47.853) * 43758.5453; return x - Math.floor(x); };

/** Sample an index from a probability array with uniform u. */
export function pick(pr, u) {
  let c = 0;
  for (let i = 0; i < pr.length; i++) { c += pr[i]; if (u < c) return i; }
  return pr.length - 1;
}
