// Small helpers for time-keyed values (all pure functions of t).
import { clamp, easeIO, easeOut } from './engine.js';

/** Piecewise value: keys = [[t, value, dur]]; from each key's t the value eases to `value` over `dur`. */
export function track(keys, ease = easeIO) {
  const k = [...keys].sort((a, b) => a[0] - b[0]);
  return t => {
    let v = k[0][1];
    for (let i = 1; i < k.length; i++) {
      const [t0, to, d = 0.5] = k[i];
      if (t < t0) break;
      v = v + (to - v) * ease(clamp((t - t0) / d));
    }
    return v;
  };
}

/** Is t inside [a, b)? */
export const within = (t, a, b) => t >= a && t < b;

/** 0→1→0 pulse around t0 (rise r, hold h, fall f). */
export const pulse = (t, t0, r = 0.2, h = 0.4, f = 0.4) =>
  t < t0 ? 0 : t < t0 + r ? (t - t0) / r : t < t0 + r + h ? 1 : Math.max(0, 1 - (t - t0 - r - h) / f);

/** Pop-in scale with a little overshoot. */
export const popIn = (t, t0, d = 0.35) => {
  const k = clamp((t - t0) / d);
  if (k <= 0) return 0.0001;
  const c1 = 1.7, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

export { easeOut };
