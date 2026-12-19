#!/usr/bin/env python3
"""Music bed + sound effects for the vertical short (series/nn-short-snake), mixed under the voice.

Same approach as scripts/build-temperature-music.py (synthesised pad, sparkle arpeggio, soft rhythm,
ducking under the narration, a limiter), retuned for a bright, playful "build it yourself" short:
major-key chords, a quicker 104 bpm pulse, and effects locked to the animation from
series/nn-short-snake/src/sfx-marks.json (export it with scripts/export-nn-short-sfx-marks.cjs).

  pip install numpy scipy pedalboard
  python3 scripts/build-nn-short-music.py

Inputs : public/series/nn-short-snake/audio/voice.mp3, series/nn-short-snake/src/{timing-data.js,sfx-marks.json}
Output : public/series/nn-short-snake/audio/film-mix.mp3
"""
import json, re, subprocess
from pathlib import Path
import numpy as np
from scipy import signal
import pedalboard as pb

ROOT = Path(__file__).resolve().parent.parent
AUD = ROOT / 'public/series/nn-short-snake/audio'
SRC = ROOT / 'series/nn-short-snake/src'
SR = 44100
rng = np.random.default_rng(20261219)

td = (SRC / 'timing-data.js').read_text()
DUR = float(re.search(r'FILM_DURATION\s*=\s*([\d.]+)', td).group(1))
SCENES = [float(x) for x in re.search(r'SCENE_STARTS\s*=\s*\[([^\]]*)\]', td).group(1).split(',')]
WORDS = json.loads(re.search(r'WORDS\s*=\s*(\[.*\]);', td).group(1))
MARKS = json.loads((SRC / 'sfx-marks.json').read_text())
N = int(DUR * SR) + SR
BPM = 104
STEP = 60 / BPM / 4
BAR = 16 * STEP


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_ad(n, att, rel):
    e = np.ones(n, np.float32)
    a, r = min(int(att * SR), n // 2), int(rel * SR)
    r = min(r, n - a)
    if a: e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if r: e[-r:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, r))
    return e


def add(buf, t0, x, amp=1.0, pan=0.5):
    i = int(t0 * SR)
    if i < 0 or i >= buf.shape[1]: return
    j = min(buf.shape[1], i + len(x))
    buf[0, i:j] += x[:j - i] * amp * np.sqrt(1 - pan)
    buf[1, i:j] += x[:j - i] * amp * np.sqrt(pan)


# ---------------------------------------------------------------- harmony: bright major loop
CHORDS = [(60, [0, 4, 7, 11, 14]), (57, [0, 3, 7, 10, 14]), (53, [0, 4, 7, 11, 14]), (55, [0, 2, 7, 10, 14])]  # Cmaj9 Am9 Fmaj9 G9sus
CH_LEN = 2 * BAR


def chord_at(t):
    return CHORDS[int(t // CH_LEN) % 4]


print('pad…', flush=True)
music = np.zeros((2, N), np.float32)
pad = np.zeros((2, N), np.float32)
k = 0
while k * CH_LEN < DUR + CH_LEN:
    t0 = k * CH_LEN
    root, iv = CHORDS[k % 4]
    n = int((CH_LEN + 1.2) * SR)
    t = np.arange(n) / SR
    env = env_ad(n, 0.6, 1.2)
    for vi, s in enumerate(iv):
        f = midi_hz(root + s - 12 + (12 if vi > 2 else 0))
        for det, pan in ((-6, 0.25), (6, 0.75)):
            ph = rng.random()
            x = (2 * ((ph + f * 2 ** (det / 1200) * t) % 1) - 1) * env * 0.05
            add(pad, t0 - 0.6, x.astype(np.float32), 1, pan)
    bass = np.sin(2 * np.pi * midi_hz(root - 24) * t) * env * 0.16
    add(pad, t0 - 0.6, bass.astype(np.float32), 1, 0.5)
    k += 1
pad = pb.Pedalboard([pb.LowpassFilter(1600), pb.Chorus(rate_hz=0.2, depth=0.3, mix=0.4),
                     pb.Reverb(room_size=0.8, damping=0.5, wet_level=0.35, dry_level=0.7, width=1.0)])(pad, SR)
music += pad

# ---------------------------------------------------------------- plucky arpeggio (8ths) + sparkle
print('arp…', flush=True)
arp = np.zeros((2, N), np.float32)
pl = int(0.45 * SR); tp = np.arange(pl) / SR
k = 0
while k * STEP * 2 < DUR - 4:
    tk = k * STEP * 2
    root, iv = chord_at(tk)
    pattern = [0, 2, 1, 3, 2, 4, 1, 3]
    m = root + iv[pattern[k % 8]] + 12
    f = midi_hz(m)
    vel = 0.05 if k % 2 else 0.065
    x = (np.sin(2 * np.pi * f * tp + 1.2 * np.sin(2 * np.pi * f * 2 * tp) * np.exp(-tp * 14)) * np.exp(-tp * 9) * vel).astype(np.float32)
    x[:48] *= np.linspace(0, 1, 48, dtype=np.float32)
    add(arp, tk, x, 1, 0.35 + 0.3 * ((k % 4) / 3))
    k += 1
arp = pb.Pedalboard([pb.HighpassFilter(300), pb.Delay(delay_seconds=STEP * 3, feedback=0.3, mix=0.25),
                     pb.Reverb(room_size=0.6, wet_level=0.3, dry_level=0.8)])(arp, SR)
music += arp


# ---------------------------------------------------------------- soft groove
def mk_kick():
    n = int(0.32 * SR); t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t * 32)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)).astype(np.float32)


def mk_noise(dur, lo, hi, decay):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * np.exp(-t * decay)
    return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)


print('groove…', flush=True)
groove = np.zeros((2, N), np.float32)
KICK, HAT, CLAP = mk_kick(), mk_noise(0.06, 7000, 15000, 70), mk_noise(0.18, 900, 4000, 22)
KP, HP, CP = 'x.....x...x.....', '..o...o...o...o.', '....x.......x...'
k = 0
first = WORDS[0][1]
while k * STEP < DUR - 3.5:
    tk = k * STEP + first
    s = k % 16
    # quieter in the opening and while the end card holds; fuller during the evolution montage
    lvl = 0.55 if tk < SCENES[1] else 1.0
    if KP[s] == 'x': add(groove, tk, KICK, 0.20 * lvl, 0.5)
    if HP[s] == 'o': add(groove, tk, HAT, 0.05 * lvl, 0.62)
    if CP[s] == 'x' and tk > SCENES[1]: add(groove, tk, CLAP, 0.05 * lvl, 0.45)
    k += 1
groove = pb.Pedalboard([pb.Reverb(room_size=0.3, wet_level=0.12, dry_level=1.0)])(groove, SR)
music += groove

# fade the music out over the end card and in at the start
fade = np.ones(N, np.float32)
fade[:int(0.8 * SR)] = np.linspace(0, 1, int(0.8 * SR))
e0 = int((DUR - 3.2) * SR)
fade[e0:] = np.linspace(1, 0, N - e0) ** 1.5
music *= fade[None, :]

# ---------------------------------------------------------------- ducking under the voice
print('ducking…', flush=True)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(AUD / 'voice.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
voice = np.frombuffer(raw, np.float32).copy()
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
HOP = 1024
frames = N // HOP
rms = np.sqrt(np.convolve(voice[:frames * HOP].reshape(frames, HOP).__pow__(2).mean(1), np.ones(6) / 6, mode='same'))
speaking = (rms > 0.02).astype(np.float32)
sm = np.convolve(speaking, np.ones(10) / 10, mode='same')
gain = 10 ** (np.interp(np.arange(N) / HOP, np.arange(frames), -7.0 * sm) / 20)
voice_rms = float(np.sqrt(np.mean(voice[voice != 0] ** 2)))
music_rms = float(np.sqrt(np.mean(music ** 2))) + 1e-9
music *= (voice_rms * 10 ** (-12.5 / 20) / music_rms) * gain[None, :].astype(np.float32)


# ---------------------------------------------------------------- sound effects
def thud(big=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 55 + 110 * np.exp(-t * 25)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.5 * mk_noise(0.45, 120, 900, 18)[:n]
    return (x / np.abs(x).max() * big).astype(np.float32)


def click(bright=1.0):
    n = int(0.08 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * np.exp(-t * 700) + 0.7 * np.sin(2 * np.pi * 1700 * bright * t) * np.exp(-t * 220)
    x = signal.sosfilt(signal.butter(2, [800, 9000], 'band', fs=SR, output='sos'), x)
    return (x / np.abs(x).max()).astype(np.float32)


def ratchet(dur=1.5):
    n = int(dur * SR); x = np.zeros(n, np.float32); tk, gap = 0.0, 0.03
    c = click(1.3) * 0.7
    while tk < dur - 0.05:
        i = int(tk * SR); j = min(n, i + len(c)); x[i:j] += c[:j - i]; tk += gap; gap *= 1.13
    return x


def whoosh(dur=0.6, up=True):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    lo = np.linspace(300, 3000, n) if up else np.linspace(3000, 300, n)
    out = np.zeros(n, np.float32)
    for i0 in range(0, n, 2048):
        sos = signal.butter(2, [lo[i0], lo[i0] * 2.2], 'band', fs=SR, output='sos')
        out[i0:i0 + 2048] = signal.sosfilt(sos, x[i0:i0 + 2048])
    return (out * np.sin(np.pi * t / dur) ** 2 / (np.abs(out).max() + 1e-9)).astype(np.float32)


def chime(notes=(76, 79, 84), gap=0.07):
    n = int(1.6 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for i, m in enumerate(notes):
        tt = np.clip(t - i * gap, 0, None)
        x += (t >= i * gap) * np.sin(2 * np.pi * midi_hz(m) * tt) * np.exp(-tt * 3.5) + 0.3 * (t >= i * gap) * np.sin(2 * np.pi * midi_hz(m) * 2 * tt) * np.exp(-tt * 6)
    return (x / np.abs(x).max()).astype(np.float32)


def pop(f0=500):
    n = int(0.16 * SR); t = np.arange(n) / SR
    f = f0 + 900 * (1 - np.exp(-t * 30))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24)).astype(np.float32)


def buzz():
    n = int(0.45 * SR); t = np.arange(n) / SR
    x = signal.square(2 * np.pi * 110 * t) * 0.5 + signal.square(2 * np.pi * 116 * t) * 0.5
    x = signal.sosfilt(signal.butter(2, 1800, 'low', fs=SR, output='sos'), x) * env_ad(n, 0.01, 0.15)
    return (x / np.abs(x).max()).astype(np.float32)


def sink():
    n = int(0.8 * SR); t = np.arange(n) / SR
    f = 400 * np.exp(-t * 2.2) + 60
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.02, 0.5) * 0.8).astype(np.float32)


def stamp():
    return (thud(0.8) * 0.7 + np.pad(click(0.8), (0, int(0.45 * SR) - int(0.08 * SR)))).astype(np.float32)


def zap():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 2400 * np.exp(-t * 9) + 300
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)


def dice():
    x = np.zeros(int(1.2 * SR), np.float32)
    for i, tk in enumerate([0, 0.18, 0.32, 0.43, 0.51, 0.57]):
        c = click(0.6 + 0.1 * i); j = int(tk * SR); x[j:j + len(c)] += c * (1 - i * 0.12)
    return x


def fast():
    x = np.zeros(int(2.0 * SR), np.float32)
    tk, gap = 0.0, 0.12
    while tk < 1.9:
        c = click(1.5) * 0.6; j = int(tk * SR); x[j:j + len(c)] += c[:len(x) - j]; tk += gap; gap = max(0.035, gap * 0.88)
    return x


def hum():
    n = int(2.4 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) for f in (220, 330.5, 441)) * env_ad(n, 0.5, 1.2)
    return (x / np.abs(x).max()).astype(np.float32)


def crash():
    return (thud(1.0) * 0.6 + mk_noise(0.45, 1500, 9000, 12)[:int(0.45 * SR)] * 2).astype(np.float32)


print('effects…', flush=True)
sfx = np.zeros((2, N), np.float32)
for kind, t0 in MARKS:
    pan = 0.4 + 0.2 * rng.random()
    if kind == 'drop': add(sfx, t0 - 0.02, thud(1.0), 0.30, pan)
    elif kind == 'dropSmall': add(sfx, t0 - 0.02, thud(0.7), 0.16, pan); add(sfx, t0, click(0.8), 0.06, pan)
    elif kind == 'ratchet': add(sfx, t0, ratchet(1.6), 0.10, pan)
    elif kind == 'slide': add(sfx, t0, whoosh(0.5), 0.07, 0.6)
    elif kind == 'chime': add(sfx, t0, chime((79, 84)), 0.07, 0.55)
    elif kind == 'click': add(sfx, t0, click(1.0), 0.16, pan)
    elif kind == 'whoosh': add(sfx, t0 - 0.1, whoosh(0.6), 0.10, pan)
    elif kind == 'buzz': add(sfx, t0, buzz(), 0.07, 0.5)
    elif kind == 'fast': add(sfx, t0, fast(), 0.10, 0.5)
    elif kind == 'win': add(sfx, t0, chime(), 0.11, 0.5); add(sfx, t0, pop(700), 0.05, 0.3); add(sfx, t0 + 0.05, pop(800), 0.05, 0.7)
    elif kind == 'pop': add(sfx, t0, pop(), 0.09, pan)
    elif kind == 'hum': add(sfx, t0, hum(), 0.035, 0.5)
    elif kind == 'sink': add(sfx, t0, sink(), 0.10, pan)
    elif kind == 'stamp': add(sfx, t0, stamp(), 0.18, 0.5)
    elif kind == 'zap': add(sfx, t0, zap(), 0.07, pan)
    elif kind == 'dice': add(sfx, t0, dice(), 0.16, 0.6)
    elif kind == 'flash': add(sfx, t0 - 0.45, whoosh(0.55), 0.14, 0.5); add(sfx, t0, chime((84, 88, 91), 0.05), 0.06, 0.5)
    elif kind == 'crash':
        for i in range(5): add(sfx, t0 + i * 0.55 + rng.random() * 0.2, crash(), 0.06, 0.25 + 0.5 * rng.random())
sfx = pb.Pedalboard([pb.Reverb(room_size=0.25, damping=0.5, wet_level=0.12, dry_level=1.0, width=0.7)])(sfx, SR)

# ---------------------------------------------------------------- final mix
mix = music + sfx + np.stack([voice, voice])
mix = pb.Pedalboard([pb.Limiter(threshold_db=-1.5, release_ms=120)])(mix.astype(np.float32), SR)
mix = mix[:, :int(DUR * SR)]
mix *= 10 ** (-1.0 / 20) / max(1e-9, float(np.abs(mix).max()))
pcm = (np.clip(mix.T, -1, 1) * 32767).astype('<i2').tobytes()
out = AUD / 'film-mix.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
                '-codec:a', 'libmp3lame', '-b:a', '192k', str(out)], input=pcm, check=True)
print(f'{len(MARKS)} effect marks; wrote {out.relative_to(ROOT)} ({DUR:.1f} s)')
