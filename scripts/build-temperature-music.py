#!/usr/bin/env python3
"""Synthesize the music bed and sound effects for Deep Dive 04 (Temperature and Sampling) and mix
them under the narration. Adapted from scripts/build-llm-deep-dive-music.py (same pad / sparkle /
rhythm / transition design and the same ducking), with three additions for this episode:

- The rhythm's randomness follows the temperature on screen: where the film shows a cold dial
  (section 6 turned down, the cold particles in section 7, the cold panel in section 8) the groove
  is tight and sparse; where it is hot it gets loose, with extra random ticks and timing jitter.
- Wheel sounds: a decelerating ratchet and a soft pop on every wheel landing, short blips for the
  one-spin-per-token run, UI clicks on "regenerate", and scissor snips for top-k / top-p. Their
  times come from series/temperature-and-sampling/src/sfx-marks.json (exported from the page with
  scripts/export-temperature-sfx-marks.cjs, so the sounds sit exactly on the animation).
- Like / subscribe / bell clicks at the end, timed from the word timings as in Part 03.

  pip install numpy scipy pedalboard
  python3 scripts/build-temperature-music.py

Inputs : public/series/temperature-and-sampling/audio/film.mp3 (voice only),
         series/temperature-and-sampling/src/timing-data.js, .../src/sfx-marks.json
Output : public/series/temperature-and-sampling/audio/film-mix.mp3 (voice + music + sfx, stereo)
"""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
import pedalboard as pb

ROOT = Path(__file__).resolve().parent.parent
AUD = ROOT / 'public/series/temperature-and-sampling/audio'
SR = 44100
rng = np.random.default_rng(20261218)

# ---------------------------------------------------------------- timing
td = (ROOT / 'series/temperature-and-sampling/src/timing-data.js').read_text()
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
    ['D maj9', 'B m11', 'G maj9', 'A 6sus'],      # 1 same question, different answers
    ['F maj9', 'D m9', 'Bb maj9', 'C 6sus'],      # 2 scores
    ['A m9', 'F maj9', 'C maj9', 'G 6sus'],       # 3 softmax
    ['E m9', 'C maj9', 'G 6', 'D maj9'],          # 4 greedy vs the wheel
    ['B m9', 'G maj9', 'D maj9', 'A 6sus'],       # 5 one pick changes everything
    ['G maj9', 'E m9', 'C maj7#11', 'D 6sus'],    # 6 the dial
    ['E m9', 'C maj7#11', 'A m9', 'B sus'],       # 7 physics
    ['D maj9', 'F# m11', 'G maj9', 'A 6'],        # 8 too cold, too hot
    ['C# m9', 'A maj9', 'E maj9', 'B 6sus'],      # 9 trimming, who sets the dials
    ['D maj9', 'B m9', 'G maj9', 'A 6sus'],       # 10 more than the dial
]
ENERGY = [0.7, 0.75, 0.85, 0.85, 0.8, 0.9, 0.6, 1.0, 0.85, 0.75]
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
        prob = 0.16 * ENERGY[si] * max(0.0, edge) * (1.6 if k % 4 == 0 else 1.0 if k % 2 == 0 else 0.55)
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
    dict(kick='x.......o.......', hat='..o...o...o...o.', tick='................', shk='................', blip='......?.......?.'),  # 1 different answers
    dict(kick='x.......x.......', hat='..o...o...o...o.', tick='o.o.o.o.o.o.o.o.', shk='................', blip='................'),  # 2 scores
    dict(kick='x.....o...x.....', hat='..o...o...o...o.', tick='x...o...x...o...', shk='.?.o.?.o.?.o.?.o', blip='................'),  # 3 softmax
    dict(kick='x...o...x...o...', hat='..x...x...x...x.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='....?.......?...'),  # 4 the wheel
    dict(kick='x.....x...o..x..', hat='.oxo.oxo.oxo.oxo', tick='................', shk='................', blip='....?.......?...'),  # 5 snowball
    dict(kick='x.......x.......', hat='..o...o...o...o.', tick='?.?.?.?.?.?.?.?.', shk='................', blip='......?.......?.'),  # 6 the dial
    dict(kick='x...............', hat='....o.......o..?', tick='................', shk='..?...?...?...?.', blip='................'),  # 7 physics
    dict(kick='x..o......x..o..', hat='.o.o.o.o.o.o.o.o', tick='?.?.?.?.?.?.?.?.', shk='................', blip='..?.?...??..?.?.'),  # 8 cold / hot
    dict(kick='x...o...x...o...', hat='..x...x...x...x.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='......?.......?.'),  # 9 trimming
    dict(kick='x.....o.x.......', hat='..x...x...x...x.', tick='................', shk='.o.o.o.o.o.o.o.o', blip='......?.......?.'),  # 10 big picture
]
RLEVEL = [0.6, 0.75, 0.85, 0.85, 0.85, 0.9, 0.6, 0.95, 0.85, 0.85]

# Temperature on screen → how loose the groove is (-1 = ice cold and tight, +1 = hot and loose).
# Spans are section-local seconds taken from the narration cues of sections 6-8.
import json as _json
_W = _json.loads(re.search(r'WORDS\s*=\s*(\[.*\]);', td, re.S).group(1))
def _at(si, phrase, after=0.0):
    q = [re.sub(r"[^a-z0-9']", '', w.lower()) for w in phrase.split()]
    ws = _W[si]; n = [re.sub(r"[^a-z0-9']", '', w[0].lower().replace('’', "'")) for w in ws]
    for i in range(len(ws) - len(q) + 1):
        if ws[i][1] >= after and n[i:i + len(q)] == q:
            return ws[i][1]
    raise SystemExit(f'cue not found: {phrase}')
HEAT_SPANS = [  # (section, from, to, heat)
    (5, _at(5, 'Now turn it down'), _at(5, 'Now turn it up'), -0.6),
    (5, _at(5, 'Now turn it up'), _at(5, "doesn't add anything"), 0.7),
    (6, _at(6, "When it's cold"), _at(6, 'Heat them up'), -1.0),
    (6, _at(6, 'Heat them up'), _at(6, 'The maths physicists'), 1.0),
    (7, _at(7, 'Very cold'), _at(7, 'In the middle'), -1.0),
    (7, _at(7, 'And very hot'), _at(7, "So here's the important"), 1.0),
]
def heat(tk):
    for si, a, b, h in HEAT_SPANS:
        t0, t1 = OFFSETS[si] + a, OFFSETS[si] + b
        if t0 <= tk < t1:
            return h * min(1.0, (tk - t0) / 1.5, (t1 - tk) / 1.0)
    return 0.0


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
        lvl = RLEVEL[si] * float(np.clip((tk - a - 2.0) / 8.0, 0, 1)) * float(np.clip((b - 4.0 - tk) / 4.0, 0, 1))
        bar = int(tk // BAR)
        step = k % 16
        if lvl > 0:
            for inst, row in pat.items():
                c = row[step]
                h = heat(tk)
                p_maybe = float(np.clip(0.35 + 0.5 * h, 0.0, 0.95))
                if h > 0.2 and c == '.' and inst in ('tick', 'blip') and rng.random() < 0.22 * h:
                    c = 'o'                                         # hot: stray extra hits
                if h < -0.2 and c == 'o' and inst in ('hat', 'shk') and rng.random() < -0.6 * h:
                    continue                                        # cold: thinner, tighter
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
                off = tk + (0.012 if step % 2 else 0.0) * (1 - max(0.0, -h)) + (rng.random() - 0.5) * (0.006 + 0.05 * max(0.0, h))
                i = int(off * SR); j = min(N, i + len(x))
                rhy[0, i:j] += x[:j - i] * np.sqrt(1 - pan); rhy[1, i:j] += x[:j - i] * np.sqrt(pan)
            if bar % 4 == 3 and step in (13, 15) and si not in (0, 3):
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

# ---------------------------------------------------------------- UI click sounds (like / subscribe / bell)
# The visual cursor in section 10 clicks right after the words "like" and "subscribe", then the
# bell 0.6 s later (see series/temperature-and-sampling/src/s10.js); these offsets mirror that code.
import json
WORDS = json.loads(re.search(r'WORDS\s*=\s*(\[.*\]);', td, re.S).group(1))
w10 = WORDS[9]
def word_t(w, after=0.0):
    return next(x[1] for x in w10 if x[1] >= after and re.sub(r'[^a-z]', '', x[0].lower()) == w)
t_please = word_t('please')
t_like = OFFSETS[9] + word_t('like', t_please) + 0.04
t_sub = OFFSETS[9] + word_t('subscribe', t_please) + 0.08
t_bell = t_sub + 0.6


def click(bright=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    def tr(t0, amp):
        k = np.clip(t - t0, 0, None) * (t >= t0)
        x = rng.standard_normal(n) * np.exp(-k * 900) + 0.8 * np.sin(2 * np.pi * 1400 * bright * k) * np.exp(-k * 260)
        return x * (t >= t0) * amp
    x = tr(0.0, 1.0) + tr(0.065, 0.55)                       # press + release
    x = signal.sosfilt(signal.butter(2, [900, 9000], 'band', fs=SR, output='sos'), x)
    return (x / np.abs(x).max()).astype(np.float32)


def pop():
    n = int(0.18 * SR); t = np.arange(n) / SR
    f = 520 + 900 * (1 - np.exp(-t * 30))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)).astype(np.float32)


def ding():
    n = int(1.4 * SR); t = np.arange(n) / SR
    x = sum(a0 * np.sin(2 * np.pi * f0 * t) * np.exp(-t * d0) for f0, a0, d0 in ((1568, 1.0, 3.2), (2352, 0.5, 4.5), (3920, 0.25, 6.0)))
    x[:200] *= np.linspace(0, 1, 200)
    return (x / np.abs(x).max()).astype(np.float32)


sfx = np.zeros_like(mix)
# ---------------------------------------------------------------- wheel / click / snip effects
def ratchet(dur=1.4):
    # decelerating pointer ticks: intervals grow as the wheel slows
    n = int(dur * SR); x = np.zeros(n, np.float32); tk = 0.0; gap = 0.035
    clk = mk_tick() * 0.8
    while tk < dur - 0.05:
        i = int(tk * SR); j = min(n, i + len(clk)); x[i:j] += clk[:j - i] * (0.5 + 0.5 * tk / dur)
        tk += gap; gap *= 1.16
    return x


def snip():
    n = int(0.22 * SR); t = np.arange(n) / SR
    def cut(t0):
        k = np.clip(t - t0, 0, None)
        return rng.standard_normal(n) * np.exp(-k * 140) * (t >= t0) + 0.6 * np.sin(2 * np.pi * 4200 * k) * np.exp(-k * 90) * (t >= t0)
    x = cut(0.0) + 0.8 * cut(0.09)
    x = signal.sosfilt(signal.butter(2, [2500, 12000], 'band', fs=SR, output='sos'), x)
    return (x / np.abs(x).max()).astype(np.float32)


def blip(f=1760):
    n = int(0.16 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 30)
    x[:64] *= np.linspace(0, 1, 64)
    return x.astype(np.float32)


MARKS = _json.loads((ROOT / 'series/temperature-and-sampling/src/sfx-marks.json').read_text())
EVENTS = []
for kind, t0 in MARKS:
    if kind == 'land':
        r = ratchet(1.2); EVENTS += [(t0 - 1.2, r, 0.10, 0.5), (t0, pop(), 0.07, 0.5)]
    elif kind == 'soft':
        EVENTS += [(t0 - 0.35, ratchet(0.35), 0.06, 0.45), (t0, blip(1318 + 220 * rng.random()), 0.05, 0.55)]
    elif kind == 'click':
        EVENTS += [(t0, click(1.0), 0.22, 0.4)]
    elif kind == 'snip':
        EVENTS += [(t0, snip(), 0.16, 0.6)]
for t0, x, amp, pan in EVENTS + [(t_like, click(1.0), 0.32, 0.42), (t_like + 0.02, pop(), 0.06, 0.42),
                                 (t_sub, click(1.1), 0.32, 0.55), (t_sub + 0.02, pop(), 0.06, 0.55),
                                 (t_bell, click(1.2), 0.3, 0.66), (t_bell + 0.03, ding(), 0.05, 0.66)]:
    i = int(t0 * SR); j = min(mix.shape[1], i + len(x))
    if i < 0: continue
    sfx[0, i:j] += x[:j - i] * amp * np.sqrt(1 - pan); sfx[1, i:j] += x[:j - i] * amp * np.sqrt(pan)
print(f'{len(MARKS)} animation sound marks')
sfx = pb.Pedalboard([pb.Reverb(room_size=0.25, damping=0.5, wet_level=0.12, dry_level=1.0, width=0.7)])(sfx, SR)
mix = mix + sfx
print(f'clicks at {t_like:.2f}s, {t_sub:.2f}s, {t_bell:.2f}s')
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
