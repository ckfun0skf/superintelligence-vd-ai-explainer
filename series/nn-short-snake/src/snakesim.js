// Deterministic Snake simulations for the short (no Math.random): one function per "generation".
import { hash } from './engine.js';

export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];

function foodAt(N, seed, k, body) {
  for (let tries = 0; tries < 80; tries++) {
    const f = [Math.floor(hash(seed * 13.7 + k * 7.1 + tries * 1.3) * N), Math.floor(hash(seed * 29.3 + k * 11.9 + tries * 2.7 + 3) * N)];
    if (!body.some(b => eq(b, f))) return f;
  }
  return [0, 0];
}
function reach(N, body, start) {
  // flood fill: how many free cells can the head still reach (tail counts as free)
  const blocked = new Set(body.slice(0, -1).map(b => b[0] * 64 + b[1]));
  const seen = new Set([start[0] * 64 + start[1]]);
  const q = [start];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy, k = nx * 64 + ny;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || blocked.has(k) || seen.has(k)) continue;
      seen.add(k); q.push([nx, ny]);
    }
  }
  return seen.size;
}

/**
 * policy: 'random' (first generation: crashes fast) or 'chase' (trained: hunts food, avoids traps).
 * Returns states [{body, food, crashed, apples, turn}] (turn: -1 left, 0 straight, 1 right).
 */
export function simulate(N, seed, policy, maxSteps = 200, len = 3) {
  const mid = Math.floor(N / 2);
  let body = Array.from({ length: len }, (_, i) => [len - 1 - i + (policy === 'random' ? Math.floor(hash(seed) * 2) + 1 : 0), mid - (policy === 'random' ? Math.floor(hash(seed + 5) * 3) : 0)]);
  let dir = 0, apples = 0, crashed = false, k = 0;
  let food = foodAt(N, seed, 0, body);
  const states = [{ body: body.map(b => [...b]), food: [...food], crashed, apples, turn: 0 }];
  for (let s = 0; s < maxSteps && !crashed; s++) {
    const opts = [[0, 0], [3, -1], [1, 1]].map(([turn, rel], ai) => {
      const nd = (dir + turn) % 4, h = [body[0][0] + DIRS[nd][0], body[0][1] + DIRS[nd][1]];
      const safe = h[0] >= 0 && h[1] >= 0 && h[0] < N && h[1] < N && !body.slice(0, -1).some(b => eq(b, h));
      let sc;
      if (policy === 'random') sc = (hash(seed * 101 + s * 3.7 + ai) - 0.5) * 4 + (ai === 0 ? 0.9 : 0) + (safe ? 0.3 : 0);
      else {
        const dist = Math.abs(h[0] - food[0]) + Math.abs(h[1] - food[1]);
        const room = safe ? reach(N, [h, ...body], h) : 0;
        sc = (safe ? 1000 : -1e6) + (room >= body.length + 2 ? 500 : room * 5) - dist * 3 + (ai === 0 ? 0.5 : 0);
      }
      return { nd, h, safe, sc, rel };
    });
    let best = 0; opts.forEach((o, i) => { if (o.sc > opts[best].sc) best = i; });
    const o = opts[best];
    dir = o.nd;
    if (!o.safe) crashed = true;
    else {
      body.unshift(o.h);
      if (eq(o.h, food)) { apples++; k++; food = foodAt(N, seed, k, body); } else body.pop();
    }
    states.push({ body: body.map(b => [...b]), food: [...food], crashed, apples, turn: o.rel });
  }
  return states;
}

/** Generation ten: survives by looping round a rectangle, never going for the food. */
export function circleStates(N, seed, steps = 80, len = 5) {
  const x0 = 1 + Math.floor(hash(seed) * 2), y0 = 1 + Math.floor(hash(seed + 3) * 2);
  const w = 3 + Math.floor(hash(seed + 7) * 2), h = 2 + Math.floor(hash(seed + 9) * 2);
  const loop = [];
  for (let x = x0; x < x0 + w; x++) loop.push([x, y0]);
  for (let y = y0; y < y0 + h; y++) loop.push([x0 + w, y]);
  for (let x = x0 + w; x > x0; x--) loop.push([x, y0 + h]);
  for (let y = y0 + h; y > y0; y--) loop.push([x0, y]);
  const food = [Math.min(N - 1, x0 + w + 2), Math.max(0, N - 2)];
  const off = Math.floor(hash(seed + 11) * loop.length);
  return Array.from({ length: steps }, (_, s) => ({
    body: Array.from({ length: len }, (_, i) => loop[((s + off - i) % loop.length + loop.length) % loop.length]),
    food, crashed: false, apples: 0, turn: 0,
  }));
}

/** A Hamiltonian cycle on an even N×N board (the perfect game fills every cell). */
export function hamiltonCycle(N) {
  const c = [];
  for (let y = 0; y < N; y++) {
    if (y % 2 === 0) for (let x = 1; x < N; x++) c.push([x, y]);
    else for (let x = N - 1; x >= 1; x--) c.push([x, y]);
  }
  for (let y = N - 1; y >= 0; y--) c.push([0, y]);
  return c;
}
