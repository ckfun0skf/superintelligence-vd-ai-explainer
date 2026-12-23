#!/usr/bin/env python3
"""Synthesize the music bed and sound effects for Deep Dive 05 (the context window and memory) and mix
them under the narration. Same pad / sparkle / rhythm / transition design and ducking as Deep Dives 03 and 04.

New for this episode:
- The amber note has its own sound: three rising bells when it reaches the desk, a falling low note when it is lost.
- The room has sounds: paper, wood, the notebook, the shutter, wind, handshakes, coins. Their times come from
  series/context-window/src/sfx-marks.json (exported from the page with scripts/export-context-window-sfx-marks.cjs),
  so they sit exactly on the animation.
- The memory game in section 10 is left almost silent, so the list can be heard and remembered.

  pip install numpy scipy pedalboard
  python3 scripts/build-context-window-music.py

Inputs : public/series/context-window/audio/film.mp3 (voice only), series/context-window/src/timing-data.js and sfx-marks.json
Output : public/series/context-window/audio/film-mix.mp3 (voice + music + effects, stereo)
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
import pedalboard as pb

ROOT = Path(__file__).resolve().parent.parent
AUD = ROOT / 'public/series/context-window/audio'
SR = 44100
rng = np.random.default_rng(20261223)

# ---------------------------------------------------------------- timing
td = (ROOT / 'series/context-window/src/timing-data.js').read_text()
OFFSETS = [float(x) for x in re.search(r'OFFSETS\s*=\s*\[([^\]]*)\]', td).group(1).split(',')]
DUR = float(re.search(r'FILM_DURATION\s*=\s*([\d.]+)', td).group(1))
N = int(DUR * SR) + SR
BOUNDS = OFFSETS + [DUR]

# ---------------------------------------------------------------- harmony
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
SHAPES = {  # open voicings (semitones above root, root itself is played as bass)
    'maj9': [7, 16, 14 + 12 - 12, 23], 'm9': [7, 15, 14, 22], 'm11': [7, 15, 17, 22], '6sus': [7, 14, 17, 21],
    'maj7#11': [7, 16, 18, 23], 'sus': [7, 14, 17, 24], '6': [7, 16, 21, 26],
}
PROG = [
    ['A m9', 'F maj9', 'C maj9', 'G 6sus'],       # 1 the mystery
    ['F maj9', 'D m9', 'Bb maj9', 'C 6sus'],      # 2 the expert
    ['D maj9', 'B m11', 'G maj9', 'A 6sus'],      # 3 what's on the desk
    ['E m9', 'C maj9', 'G 6', 'D maj9'],          # 4 one piece at a time
    ['C# m9', 'A maj9', 'E maj9', 'B 6sus'],      # 5 attention
    ['A m9', 'F maj9', 'C maj9', 'G 6sus'],       # 6 rereading
    ['B m9', 'G maj9', 'D maj9', 'A 6sus'],       # 7 the formula
    ['G maj9', 'E m9', 'C maj7#11', 'D 6sus'],    # 8 how big
    ['E m9', 'C maj7#11', 'A m9', 'B sus'],       # 9 full
    ['C# m9', 'A maj9', 'E maj9', 'B 6sus'],      # 10 giant desk
    ['F maj9', 'D m9', 'Bb maj9', 'C 6sus'],      # 11 clean desk
    ['D maj9', 'F# m11', 'G maj9', 'A 6'],        # 12 notebook
    ['G maj9', 'E m9', 'C maj7#11', 'D 6sus'],    # 13 library
    ['D maj9', 'B m9', 'G maj9', 'A 6sus'],       # 14 the desk again
]
ENERGY = [0.6, 0.6, 0.65, 0.85, 0.9, 0.85, 0.8, 0.9, 0.7, 0.85, 0.65, 0.8, 0.9, 0.75]
CHORD_LEN = 11.0


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def chord_notes(name):
    r, sh = name.split()
    root = NOTE[r]
    base = 48 + root if root <= 5 else 36 + root   # keep the pad between ~C3 and ~F4
    return base - 12, [base + s for s in SHAPES[sh]]


def schedule():
    """[(start, end, chordName, sectionIndex)] covering the film."""
    out = []
    for si in range(len(OFFSETS)):
        a, b = BOUNDS[si], BOUNDS[si + 1]
        n = max(1, round((b - a) / CHORD_LEN))
        L = (b - a) / n
        for k in range(n):
            out.append((a + k * L, a + (k + 1) * L, PROG[si][k % 4], si))
    # end on the home chord
    s, e, _, si = out[-1]
    out[-1] = (s, e, 'D maj9', si)
    return out


SCHED = schedule()

# ---------------------------------------------------------------- helpers
def env_adsr(n, att, rel):
    e = np.ones(n, np.float32)
    a, r = int(att * SR), int(rel * SR)
    a = min(a, n // 2); r = min(r, n - a)
    if a: e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if r: e[-r:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, r))
    return e


def saw(freq, n, phase0):
    ph = (phase0 + freq * np.arange(n) / SR) % 1.0
    return (2 * ph - 1).astype(np.float32)


def add(buf, start, x):
    i = int(start * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[:j - i]


# ---------------------------------------------------------------- pad
print('pad…', flush=True)
padL = np.zeros(N, np.float32); padR = np.zeros(N, np.float32); sub = np.zeros(N, np.float32)
OVER = 3.5  # cross-fade overlap (s)
for (s, e, name, si) in SCHED:
    bass, notes = chord_notes(name)
    st = max(0.0, s - OVER / 2); n = int((e - s + OVER) * SR)
    env = env_adsr(n, 3.2, 3.8)
    for vi, m in enumerate(notes):
        f = midi_hz(m)
        for d, pan in ((-7, 0.2), (0, 0.5), (7, 0.8)):
            x = saw(f * 2 ** (d / 1200), n, rng.random()) * env * (0.11 if vi < 3 else 0.07)
            add(padL, st, x * np.sqrt(1 - pan)); add(padR, st, x * np.sqrt(pan))
    t = np.arange(n) / SR
    add(sub, st, (np.sin(2 * np.pi * midi_hz(bass) * t) * env * 0.16).astype(np.float32))

# breathing low-pass: cross-fade a dark and a bright filtered copy with a slow LFO
dark = signal.butter(2, 650, 'low', fs=SR, output='sos')
bright = signal.butter(2, 1900, 'low', fs=SR, output='sos')
tt = np.arange(N) / SR
lfo = (0.5 + 0.5 * np.sin(2 * np.pi * tt / 27.0 - 1.2)).astype(np.float32) * 0.8
# brighten a little towards each section's middle, darken at the ends
for si in range(len(OFFSETS)):
    a, b = BOUNDS[si], BOUNDS[si + 1]
    i, j = int(a * SR), int(b * SR)
    lfo[i:j] *= (0.55 + 0.45 * np.sin(np.linspace(0, np.pi, j - i))).astype(np.float32)
pad = []
for ch in (padL, padR):
    d = signal.sosfilt(dark, ch).astype(np.float32); b = signal.sosfilt(bright, ch).astype(np.float32)
    pad.append(d * (1 - lfo) + b * lfo)
pad = np.stack(pad)
hp = signal.butter(2, 110, 'high', fs=SR, output='sos')
pad = signal.sosfilt(hp, pad, axis=1).astype(np.float32)
pad += sub[None, :]
pad = pb.Pedalboard([pb.Chorus(rate_hz=0.18, depth=0.35, mix=0.45, centre_delay_ms=9),
                     pb.Reverb(room_size=0.92, damping=0.55, wet_level=0.42, dry_level=0.62, width=1.0)])(pad, SR)

# ---------------------------------------------------------------- sparkle arpeggio
print('sparkle…', flush=True)
import json as _j
_g = next(x[1] for x in _j.loads(re.search(r'WORDS\s*=\s*(\[.*\]);', td, re.S).group(1))[9] if x[1] > 60) + OFFSETS[9]
QUIET = lambda tk: 0.12 if _g < tk < _g + 34 else 1.0
spk = np.zeros((2, N), np.float32)
STEP = 60 / 96 / 4  # 16ths at 96 bpm
pl = int(0.9 * SR); tp = np.arange(pl) / SR
for (s, e, name, si) in SCHED:
    _, notes = chord_notes(name)
    tones = sorted({m + 24 for m in notes} | {notes[0] + 36, notes[1] + 24})
    k = int(np.ceil(s / STEP))
    while k * STEP < e - 0.2:
        tk = k * STEP
        # section edges stay calm; density follows the section's energy
        a, b = BOUNDS[si], BOUNDS[si + 1]
        edge = min(1.0, (tk - a) / 6.0, (b - tk) / 4.0)
        prob = 0.16 * ENERGY[si] * max(0.0, edge) * QUIET(tk) * (1.6 if k % 4 == 0 else 1.0 if k % 2 == 0 else 0.55)
        if rng.random() < prob:
            m = tones[int(rng.integers(len(tones)))]
            f = midi_hz(m)
            vel = 0.05 + 0.05 * rng.random()
            mod = np.sin(2 * np.pi * f * 2 * tp) * 1.4 * np.exp(-tp * 9)
            x = (np.sin(2 * np.pi * f * tp + mod) * np.exp(-tp * 5.5) * vel).astype(np.float32)
            x[:64] *= np.linspace(0, 1, 64, dtype=np.float32)
            pan = 0.2 + 0.6 * rng.random()
            i = int(tk * SR); j = min(N, i + pl)
            spk[0, i:j] += x[:j - i] * np.sqrt(1 - pan); spk[1, i:j] += x[:j - i] * np.sqrt(pan)
        k += 1
spk = pb.Pedalboard([pb.HighpassFilter(500), pb.Delay(delay_seconds=STEP * 3, feedback=0.42, mix=0.38),
                     pb.Reverb(room_size=0.85, damping=0.4, wet_level=0.5, dry_level=0.6, width=1.0)])(spk, SR)

# ---------------------------------------------------------------- soft rhythm
# A quiet groove on the same 96 bpm grid as the arpeggio. Each section has its own pattern so
# the pulse loosely follows the topic (tokenizer: clicky ticks, embeddings: a sparse pulse,
# attention: syncopated, training: steady, tool calls: glitchy blips, big picture: fuller).
# It fades in a few seconds after each section's impact and drops out before the next riser.
print('rhythm…', flush=True)
BAR = 16 * STEP
# per section: kick, hat (closed), tick (data click), shaker, blip (pitched tool-like ping)
# x = accent, o = soft, ? = sometimes, . = rest
PAT = [
    dict(kick='x...............', hat='..o...o...o...o.', tick='................', shk='................', blip='......?.......?.'),
    dict(kick='x.......o.......', hat='....o.......o...', tick='................', shk='................', blip='..........?.....'),
    dict(kick='x.......o.......', hat='..o...o...o...o.', tick='................', shk='.?...?...?...?..', blip='................'),
    dict(kick='x...o...x...o...', hat='..o...o...o...o.', tick='o.o.o.o.o.o.o.o.', shk='................', blip='................'),
    dict(kick='x.....o...x.....', hat='.oxo.oxo.oxo.oxo', tick='................', shk='................', blip='..?.....?.....?.'),
    dict(kick='x.....x...o..x..', hat='..o...o...o...o.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='................'),
    dict(kick='x...o...x...o...', hat='..x...x...x...x.', tick='x...o...x...o...', shk='................', blip='................'),
    dict(kick='x.......x.......', hat='..o...o...o...o.', tick='................', shk='.o...o...o...o..', blip='......?.......?.'),
    dict(kick='x.......o.......', hat='....o.......o..?', tick='o...o...o...o...', shk='................', blip='................'),
    dict(kick='x..o......x..o..', hat='.o.o.o.o.o.o.o.o', tick='................', shk='................', blip='..?.?...??..?.?.'),
    dict(kick='x...............', hat='....o.......o...', tick='................', shk='..?...?...?...?.', blip='................'),
    dict(kick='x.....o.x.......', hat='..o...o...o...o.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='......?.......?.'),
    dict(kick='x...o...x...o...', hat='..x...x...x...x.', tick='?.?.?.?.?.?.?.?.', shk='................', blip='....?.......?...'),
    dict(kick='x.....o.x.......', hat='..x...x...x...x.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='......?.......?.'),
]
RLEVEL = [0.45, 0.5, 0.6, 0.85, 0.85, 0.85, 0.8, 0.85, 0.65, 0.85, 0.55, 0.75, 0.85, 0.75]

import json as _json
_W = _json.loads(re.search(r'WORDS\s*=\s*(\[.*\]);', td, re.S).group(1))
def _at(si, phrase, after=0.0):
    q = [re.sub(r"[^a-z0-9']", '', w.lower()) for w in phrase.split()]
    ws = _W[si]; n = [re.sub(r"[^a-z0-9']", '', w[0].lower().replace('’', "'")) for w in ws]
    for i in range(len(ws) - len(q) + 1):
        if ws[i][1] >= after and n[i:i + len(q)] == q:
            return ws[i][1]
    raise SystemExit(f'cue not found: {phrase}')
# the memory game stays almost silent
_q0, _q1 = OFFSETS[9] + _at(9, "Let's try something"), OFFSETS[9] + _at(9, 'AI models can')
def quiet(tk):
    return float(1 - np.clip(min((tk - _q0) / 2.0, (_q1 - tk) / 1.5), 0, 1))


def mk_kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 70 * np.exp(-t * 32)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    x += 0.15 * rng.standard_normal(n) * np.exp(-t * 180)        # soft beater
    x[:48] *= np.linspace(0, 1, 48)
    return signal.sosfilt(signal.butter(2, 900, 'low', fs=SR, output='sos'), x).astype(np.float32)


def mk_noise(dur, lo, hi, decay):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * np.exp(-t * decay)
    x = signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
    x[:24] *= np.linspace(0, 1, 24)
    return x.astype(np.float32)


def mk_tick():
    n = int(0.05 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 160) + 0.4 * rng.standard_normal(n) * np.exp(-t * 400)
    return signal.sosfilt(signal.butter(2, 1800, 'high', fs=SR, output='sos'), x).astype(np.float32)


def chord_at(tk, si):
    for (s2, e2, c2, _) in SCHED:
        if s2 <= tk < e2:
            return c2
    return PROG[si][0]


SMP = dict(kick=mk_kick(), hat=mk_noise(0.06, 6500, 15000, 70), tick=mk_tick(), shk=mk_noise(0.09, 3500, 9000, 38))
GAIN = dict(kick=0.30, hat=0.080, tick=0.050, shk=0.048, blip=0.050)
PANS = dict(kick=0.5, hat=0.62, tick=0.38, shk=0.7, blip=0.5)
rhy = np.zeros((2, N), np.float32)
for si in range(len(OFFSETS)):
    a, b = BOUNDS[si], BOUNDS[si + 1]
    pat = PAT[si]
    k = int(np.ceil((a + 2.0) / STEP))
    while k * STEP < b - 1.0:
        tk = k * STEP
        # fade in after the section impact, drop out before the next riser
        lvl = RLEVEL[si] * float(np.clip((tk - a - 2.0) / 8.0, 0, 1)) * float(np.clip((b - 4.0 - tk) / 4.0, 0, 1)) * quiet(tk)
        bar = int(tk // BAR)
        step = k % 16
        if lvl > 0:
            for inst, row in pat.items():
                c = row[step]
                p_maybe = 0.35
                if c == '.' or (c == '?' and rng.random() > p_maybe):
                    continue
                # a small fill at the end of every fourth bar
                vel = (1.0 if c == 'x' else 0.6) * (0.85 + 0.3 * rng.random()) * lvl
                if inst == 'blip':
                    _, notes = chord_notes(chord_at(tk, si))
                    m = notes[int(rng.integers(len(notes)))] + 36
                    n = int(0.12 * SR); t = np.arange(n) / SR
                    x = (np.sin(2 * np.pi * midi_hz(m) * t) * np.exp(-t * 38)).astype(np.float32)
                    x[:32] *= np.linspace(0, 1, 32, dtype=np.float32)
                else:
                    x = SMP[inst]
                x = x * vel * GAIN[inst]
                pan = PANS[inst] + (rng.random() - 0.5) * (0.3 if inst in ('blip', 'tick') else 0.08)
                # humanise by a few ms; slight swing on the off-16ths
                off = tk + (0.012 if step % 2 else 0.0) + (rng.random() - 0.5) * 0.006
                i = int(off * SR); j = min(N, i + len(x))
                rhy[0, i:j] += x[:j - i] * np.sqrt(1 - pan); rhy[1, i:j] += x[:j - i] * np.sqrt(pan)
            if bar % 4 == 3 and step in (13, 15) and si not in (0, 1, 10):
                x = SMP['hat'] * 0.6 * lvl * GAIN['hat']
                i = int(tk * SR); j = min(N, i + len(x))
                rhy[:, i:j] += x[None, :j - i] * 0.7
        k += 1
rhy = pb.Pedalboard([pb.LowpassFilter(9000),
                     pb.Reverb(room_size=0.35, damping=0.6, wet_level=0.18, dry_level=0.9, width=0.8)])(rhy, SR)

# ---------------------------------------------------------------- air + transitions
print('transitions…', flush=True)
fx = np.zeros((2, N), np.float32)
air = rng.standard_normal((2, N)).astype(np.float32)
air = signal.sosfilt(signal.butter(2, [2500, 7000], 'band', fs=SR, output='sos'), air, axis=1).astype(np.float32)
fx += air * (0.006 * (0.6 + 0.4 * np.sin(2 * np.pi * tt / 41.0)))[None, :].astype(np.float32)

for si, b in enumerate(OFFSETS[1:], start=1):
    # riser: band-passed noise sweeping up into the boundary
    L = 2.2; n = int(L * SR); i0 = int((b - L) * SR)
    noise = rng.standard_normal((2, n)).astype(np.float32)
    out = np.zeros_like(noise)
    blocks = 40
    for q in range(blocks):
        a0, a1 = q * n // blocks, (q + 1) * n // blocks
        fc = 500 * (14 ** (q / blocks))
        sos = signal.butter(2, [fc * 0.7, min(fc * 1.4, 18000)], 'band', fs=SR, output='sos')
        out[:, a0:a1] = signal.sosfilt(sos, noise[:, a0:a1], axis=1)
    shape = (np.linspace(0, 1, n) ** 2.2).astype(np.float32)
    fx[:, i0:i0 + n] += out * shape * 0.11
    # soft impact on the boundary: falling low sine + short noise puff
    n2 = int(2.4 * SR); t2 = np.arange(n2) / SR
    f = 70 * np.exp(-t2 * 1.2) + 38
    boom = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t2 * 2.0) * 0.22).astype(np.float32)
    boom[:200] *= np.linspace(0, 1, 200, dtype=np.float32)
    i1 = int(b * SR)
    fx[:, i1:i1 + n2] += boom[None, :]
    # shimmer: the new section's chord tones, high and soft
    _, notes = chord_notes(PROG[si][0])
    n3 = int(4.5 * SR); t3 = np.arange(n3) / SR
    sh = sum(np.sin(2 * np.pi * midi_hz(m + 24) * t3 + p) for m, p in zip(notes, (0, 1, 2, 3)))
    sh = (sh * (1 - np.exp(-t3 * 6)) * np.exp(-t3 * 0.9) * 0.025).astype(np.float32)
    fx[0, i1:i1 + n3] += sh; fx[1, i1:i1 + n3] += np.roll(sh, 300)
fx = pb.Pedalboard([pb.Reverb(room_size=0.9, damping=0.5, wet_level=0.45, dry_level=0.7, width=1.0)])(fx, SR)

music = pad + spk * 0.9 + fx + rhy
lv = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f'layer rms: pad {lv(pad):.1f}, sparkle {lv(spk * 0.9):.1f}, rhythm {lv(rhy):.1f}, fx {lv(fx):.1f} dB')
# overall fade in/out
fade = np.ones(N, np.float32)
fade[:int(4 * SR)] = np.linspace(0, 1, int(4 * SR)) ** 2
e0 = int((DUR - 5) * SR); fade[e0:] = np.linspace(1, 0, N - e0) ** 1.5
music *= fade[None, :]
# keep the voice band clear
music = pb.Pedalboard([pb.HighpassFilter(35), pb.PeakFilter(2600, -4.5, 0.8), pb.LowShelfFilter(180, -1.5, 0.7)])(music, SR)

# ---------------------------------------------------------------- ducking under the voice
print('ducking + mix…', flush=True)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(AUD / 'film.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
HOP = SR // 100
frames = len(voice) // HOP
rms = np.sqrt(np.mean(voice[:frames * HOP].reshape(frames, HOP) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)
active = (db > -42).astype(np.float32)
active = np.maximum(active, np.roll(active, -8))             # 80 ms look-ahead
g = np.zeros(frames, np.float32); cur = 0.0
for k in range(frames):                                     # attack 60 ms, release 700 ms
    a = active[k]
    cur += (a - cur) * (0.17 if a > cur else 0.0142)
    g[k] = cur
duck_db = -9.0 * g
gain = 10 ** (np.interp(np.arange(N) / HOP, np.arange(frames), duck_db) / 20).astype(np.float32)

speech = rms[active > 0]
voice_rms = float(np.sqrt(np.mean(speech ** 2)))
mus_rms = float(np.sqrt(np.mean(music ** 2)))
target = voice_rms * 10 ** (-11.0 / 20)                      # music bed ~11 dB under speech before ducking
music *= target / mus_rms
music *= gain[None, :]

mix = np.stack([voice, voice]) + music

# ---------------------------------------------------------------- effects from the animation marks
T = lambda d: np.arange(int(d * SR)) / SR
def norm(x):
    return (x / max(1e-9, np.abs(x).max())).astype(np.float32)
def band(x, lo, hi):
    return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def noise(d):
    return rng.standard_normal(int(d * SR))
def soft(x, a=0.004, b=0.02):
    n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def sweep_noise(d, f0, f1, shape):
    x, out, Q = noise(d), np.zeros(int(d * SR)), 36
    for q in range(Q):
        a, b = q * len(x) // Q, (q + 1) * len(x) // Q; fc = f0 * (f1 / f0) ** (q / Q)
        out[a:b] = band(x, fc * 0.7, min(fc * 1.5, 17000))[a:b]
    return norm(soft(out * shape(np.linspace(0, 1, len(x))), 0.01, 0.05))
def tone(f, d, k, h=((1, 1.0),)):
    t = T(d); return soft(sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k * (1 + 0.4 * (m - 1))) for m, a in h))
BELL = ((1, 1.0), (2.01, 0.45), (3.02, 0.22), (4.8, 0.1))
def seq(parts):
    n = max(int(t0 * SR) + len(x) for t0, x in parts); out = np.zeros(n)
    for t0, x in parts: i = int(t0 * SR); out[i:i + len(x)] += x
    return norm(out)

def paper():
    t = T(0.2); return norm(band(noise(0.2) * (np.exp(-t * 26) + 0.5 * np.exp(-((t - 0.07) * 60) ** 2)), 1400, 8500))
def riffle(d=1.3):
    return seq([(i * 0.045 * (1 - i * 0.008), paper() * (0.5 + 0.5 * rng.random())) for i in range(int(d / 0.045))])
def chime():
    return seq([(i * 0.11, tone(midi_hz(m), 1.5, 3.0, BELL) * v) for i, (m, v) in enumerate(((81, 0.6), (85, 0.75), (88, 1.0)))])
def ding():
    return norm(tone(1568, 1.1, 3.6, BELL))
def lost():                                          # the amber note is gone
    t = T(1.5); f = 196 * np.exp(-t * 0.55); return norm(soft(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + 0.25 * band(noise(1.5), 900, 5000) * np.exp(-t * 3)))
def fizzle():
    t = T(0.8); return norm(band(noise(0.8) * (rng.random(len(t)) > 0.86) * np.exp(-t * 4.5), 1800, 9000) + 0.3 * np.sin(2 * np.pi * (520 * np.exp(-t * 1.6)) * t) * np.exp(-t * 5))
def buzz():
    t = T(0.5); return norm(soft((np.sign(np.sin(2 * np.pi * 98 * t)) * 0.4 + np.sin(2 * np.pi * 146.8 * t)) * np.exp(-t * 6)))
def click():
    t = T(0.12); tr = lambda t0, a: (rng.standard_normal(len(t)) * np.exp(-np.clip(t - t0, 0, None) * 900) + 0.8 * np.sin(2 * np.pi * 1500 * t) * np.exp(-np.clip(t - t0, 0, None) * 260)) * (t >= t0) * a; return norm(band(tr(0, 1) + tr(0.065, 0.55), 900, 9000))
def pop():
    t = T(0.18); return norm(np.sin(2 * np.pi * np.cumsum(480 + 900 * (1 - np.exp(-t * 30))) / SR) * np.exp(-t * 22))
def tile():
    t = T(0.14); return norm(np.sin(2 * np.pi * 760 * t) * np.exp(-t * 42) + 0.5 * band(noise(0.14), 1500, 6000) * np.exp(-t * 90))
def thud():
    t = T(0.7); return norm(np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-t * 26)) / SR) * np.exp(-t * 7) + 0.35 * band(noise(0.7), 150, 1600) * np.exp(-t * 28))
def whoosh():
    return sweep_noise(1.1, 400, 3600, lambda u: np.sin(np.pi * u) ** 1.6)
def rise(d=2.4):
    n = sweep_noise(d, 350, 5200, lambda u: u ** 1.4 * (1 - u ** 14)); return norm(n * 0.6 + 0.4 * seq([(i * d / 14, tone(midi_hz(62 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5)), 0.5, 7)) for i in range(14)])[:len(n)] if True else n)
def creak():
    t = T(1.0); f = 90 + 45 * np.sin(2 * np.pi * 1.3 * t) + 20 * np.sin(2 * np.pi * 7 * t); saw = 2 * ((np.cumsum(f) / SR) % 1) - 1; return norm(soft(band(saw, 250, 2200) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 5.3 * t))) * np.sin(np.pi * t / 1.0), 0.05, 0.1))
def write():
    t = T(1.6); return norm(soft(band(noise(1.6), 2200, 8000) * (0.25 + np.abs(np.sin(2 * np.pi * 4.1 * t)) ** 3), 0.05, 0.1))
def snip():
    t = T(0.22); c = lambda t0: (rng.standard_normal(len(t)) * np.exp(-np.clip(t - t0, 0, None) * 140) + 0.6 * np.sin(2 * np.pi * 4200 * t) * np.exp(-np.clip(t - t0, 0, None) * 90)) * (t >= t0); return norm(band(c(0) + 0.8 * c(0.09), 2500, 12000))
def shutter():
    return seq([(i * 0.045, thud()[:int(0.12 * SR)] * 0.4 + tile()[:int(0.12 * SR)] * 0.5) for i in range(12)] + [(0.56, thud())])
def ticks(n=24, d=1.6, up=True):
    return seq([(d * (i / n) ** (0.7 if up else 1.4), tile() * (0.4 + 0.6 * i / n)) for i in range(n)])
def coins():
    return seq([(0.12 * i * (0.6 + 0.8 * rng.random()), tone(2100 + 900 * rng.random(), 0.35, 12, BELL) * (0.4 + 0.6 * rng.random())) for i in range(16)])
def threads():
    return seq([(i * 0.055, tone(midi_hz([69, 73, 76, 81, 85, 88][i % 6]), 0.7, 6, BELL) * (0.35 + 0.65 * rng.random())) for i in range(20)])
def knock():
    return seq([(0, thud()[:int(0.2 * SR)] * 0.8), (0.0, tile())])
def wind(d=3.2):
    return sweep_noise(d, 500, 2600, lambda u: np.sin(np.pi * u) ** 0.8 * (0.7 + 0.3 * np.sin(u * 23)))
def hush():
    return norm(tone(110, 2.0, 1.4, ((1, 1), (1.5, 0.4))))

FX = {  # mark → (sound, level, pan)
    'paper': (paper, .15, .45), 'flip': (paper, .16, .5), 'stack': (thud, .10, .5), 'riffle': (riffle, .12, .55), 'close': (thud, .12, .6), 'calendar': (riffle, .09, .5), 'ribbon': (threads, .055, .5),
    'chime': (chime, .10, .5), 'ding': (ding, .06, .5), 'fall': (lost, .20, .4), 'low': (lost, .10, .6), 'fizzle': (fizzle, .11, .5), 'snap': (snip, .13, .4), 'buzz': (buzz, .08, .55),
    'click': (click, .22, .5), 'pop': (pop, .075, .5), 'tile': (tile, .10, .5), 'drop': (tile, .11, .6), 'land': (thud, .17, .6), 'thud': (thud, .19, .5), 'stop': (thud, .19, .5), 'press': (thud, .15, .5), 'push': (paper, .16, .5),
    'whoosh': (whoosh, .12, .5), 'dive': (whoosh, .15, .5), 'slide': (whoosh, .07, .5), 'sweep': (whoosh, .10, .5), 'swirl': (wind, .12, .5), 'fold': (whoosh, .10, .5), 'rain': (riffle, .13, .5), 'blizzard': (wind, .17, .5),
    'rise': (rise, .10, .5), 'stairs': (rise, .13, .5), 'fast': (ticks, .09, .5), 'count': (ticks, .07, .5), 'grid': (ticks, .08, .5), 'ruler': (ticks, .10, .5), 'drawers': (ticks, .08, .5), 'threads': (threads, .07, .5), 'flow': (threads, .05, .5), 'loop': (whoosh, .09, .5),
    'creak': (creak, .10, .5), 'write': (write, .07, .6), 'snip': (snip, .14, .5), 'shut': (shutter, .16, .5), 'coins': (coins, .06, .65), 'knock': (knock, .20, .7), 'scan': (whoosh, .07, .5), 'drawer': (thud, .12, .6), 'reach': (rise, .08, .5), 'arrow': (whoosh, .08, .5), 'stars': (threads, .05, .5), 'hush': (hush, .09, .5),
}
sfx = np.zeros_like(mix)
MARKS = _json.loads((ROOT / 'series/context-window/src/sfx-marks.json').read_text())
missing = {k for k, _ in MARKS} - set(FX)
if missing: raise SystemExit(f'no sound for marks: {missing}')
for kind, t0 in MARKS:
    fn, amp, pan = FX[kind]; x = fn() * amp
    i = int(t0 * SR); j = min(mix.shape[1], i + len(x))
    if i < 0 or i >= j: continue
    sfx[0, i:j] += x[:j - i] * np.sqrt(1 - pan); sfx[1, i:j] += x[:j - i] * np.sqrt(pan)
print(f'{len(MARKS)} animation sound marks')
sfx = pb.Pedalboard([pb.Reverb(room_size=0.25, damping=0.5, wet_level=0.16, dry_level=0.95, width=0.8)])(sfx, SR)
mix = mix + sfx
mix = pb.Pedalboard([pb.Limiter(threshold_db=-1.2, release_ms=120)])(mix.astype(np.float32), SR)
mix = mix[:, :int(DUR * SR)]
mix *= 10 ** (-1.0 / 20) / max(1e-9, float(np.abs(mix).max()))  # true peak margin
import os
if os.environ.get('MUSIC_DEBUG'):
    np.save('/tmp/claude-0/music_only.npy', music[:, :int(180 * SR)])
print(f'voice rms {20*np.log10(voice_rms):.1f} dBFS, music bed {20*np.log10(target):.1f} dBFS (−9 dB while speaking), peak {20*np.log10(np.abs(mix).max()):.1f} dBFS')

pcm = (np.clip(mix.T, -1, 1) * 32767).astype('<i2').tobytes()
out = AUD / 'film-mix.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
                '-codec:a', 'libmp3lame', '-b:a', '192k', str(out)], input=pcm, check=True)
print('wrote', out.relative_to(ROOT))
