#!/usr/bin/env python3
"""Build the Deep Dive 04 (temperature & sampling) voice track and its word timings.

The Manus render (narration-v1.wav) is ~11% faster than Deep Dive 03 and has no HOLD pauses
(no silence longer than ~1.4 s). This script:
  1. aligns the raw narration to the script (pocketsphinx, ~3 min; cached in the system temp dir),
  2. slows the voice slightly with a pitch-preserving time stretch (Rubber Band via pedalboard),
  3. lengthens the silences: after sentences, after paragraphs, after HOLD cues and between
     sections (silence is inserted in the middle of the existing gap, never inside a word),
  4. writes the voice track (film.mp3), aligns it again (another ~3 min, cached) and writes
     series/temperature-and-sampling/src/timing-data.js from that final alignment.

Requires ffmpeg, numpy, pedalboard, pocketsphinx.
Usage: python3 scripts/build-temperature-audio.py [--timing-only]
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import pedalboard

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temperature_script_text import sections, ROOT  # noqa: E402
from align_temperature import align  # noqa: E402

SRC = os.path.join(ROOT, 'public/series/temperature-and-sampling/audio/narration-v1.wav')
OUT = os.environ.get('VOICE_OUT') or os.path.join(ROOT, 'public/series/temperature-and-sampling/audio/film.mp3')
TIMING = os.path.join(ROOT, 'series/temperature-and-sampling/src/timing-data.js')
CACHE = os.path.join(tempfile.gettempdir(), 'temperature-raw-align.json')
FINAL_CACHE = os.path.join(tempfile.gettempdir(), 'temperature-film-align.json')
SR = 24000

SPEED = float(os.environ.get('VOICE_SPEED', 1.0))  # 1 = voice exactly as rendered (no stretch); <1 slows it (sounded processed)
FORMANTS = os.environ.get('VOICE_FORMANTS', '1') == '1'
LEAD_IN = 1.2         # silence before the first word
TAIL = 3.0            # silence after the last word
MIN_SENT = 0.85       # minimum pause after a sentence
MIN_PARA = 1.30       # minimum pause after a paragraph
SECTION_GAP = 2.2     # pause between sections (the picture cross-fades here)
SECTION_LEAD = 1.1    # of that gap, how much belongs to the next section (its intro)


def hold_pause(n):
    """A HOLD ~n s cue becomes a pause of 1.6–2.6 s (longer dead air was a review complaint)."""
    return min(2.6, max(1.6, 0.55 * n))


def main():
    if os.path.exists(CACHE) and os.path.getmtime(CACHE) > os.path.getmtime(SRC):
        words = json.load(open(CACHE))
    else:
        print('aligning raw narration (about 3 minutes)…')
        words = align(SRC)
        json.dump(words, open(CACHE, 'w'))
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, dtype=np.float32).copy()
    if abs(SPEED - 1) < 1e-6:
        st = a                                   # no stretch: the voice stays exactly as rendered
    else:
        st = pedalboard.time_stretch(a[None, :], SR, stretch_factor=SPEED, high_quality=True,
                                     transient_mode='mixed', preserve_formants=FORMANTS)[0]
    k = len(st) / len(a)  # actual length ratio (≈ 1 / SPEED)
    for w in words:
        w['s'] *= k; w['e'] *= k

    # target pause after each word
    pieces, pos, shift = [np.zeros(int(LEAD_IN * SR), np.float32)], 0, LEAD_IN
    new_times = []
    first_word = int(max(0, words[0]['s'] - 0.05) * SR)
    pos = first_word
    shift -= first_word / SR
    for i, w in enumerate(words):
        new_times.append((w['s'] + shift, w['e'] + shift))
        if i == len(words) - 1:
            break
        nxt = words[i + 1]
        gap = nxt['s'] - w['e']
        end = w['end']
        if end == 'sec':
            target = SECTION_GAP + (hold_pause(w['hold']) - 1.0 if w['hold'] else 0)
        elif w['hold']:
            target = hold_pause(w['hold'])
        elif end == 'para':
            target = MIN_PARA
        elif end == 'sent':
            target = MIN_SENT
        else:
            target = 0
        if target > gap:
            add = target - gap
            # insert at the quietest point of the gap's middle half
            g0, g1 = int((w['e'] + gap * 0.25) * SR), int((w['e'] + gap * 0.75) * SR)
            if g1 > g0:
                env = np.convolve(np.abs(st[g0:g1]), np.ones(240) / 240, mode='same')
                cut = g0 + int(np.argmin(env))
            else:
                cut = int((w['e'] + gap / 2) * SR)
            pieces.append(st[pos:cut]); pieces.append(np.zeros(int(add * SR), np.float32))
            pos = cut
            shift += int(add * SR) / SR
    last_end = int(min(len(st), (words[-1]['e'] + 0.4) * SR))
    pieces.append(st[pos:last_end]); pieces.append(np.zeros(int(TAIL * SR), np.float32))
    out = np.concatenate(pieces)
    total = len(out) / SR

    peak = float(np.max(np.abs(out)))
    pcm = (np.clip(out / max(peak, 1e-6) * 0.89, -1, 1) * 32767).astype(np.int16)  # peak ≈ −1 dBFS
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                          '-c:a', 'libmp3lame', '-b:a', '160k', '-ar', '44100', OUT], stdin=subprocess.PIPE)
    p.communicate(pcm.tobytes())
    print(f'raw {len(a) / SR:.1f} s -> {total:.1f} s ({total / 60:.1f} min), {len(words)} words, {len(words) / total * 60:.0f} wpm overall')
    if os.environ.get('VOICE_TIMES'):
        json.dump(new_times, open(os.environ['VOICE_TIMES'], 'w'))
    if not os.environ.get('VOICE_OUT'):
        write_timing(total)


def write_timing(total=None):
    """Word timings from an alignment of the finished film.mp3 (exact, no drift)."""
    if os.path.exists(FINAL_CACHE) and os.path.getmtime(FINAL_CACHE) > os.path.getmtime(OUT):
        words = json.load(open(FINAL_CACHE))
    else:
        print('aligning the finished track (about 3–4 minutes)…')
        words = align(OUT)
        json.dump(words, open(FINAL_CACHE, 'w'))
    if total is None:
        total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]))
    secs = sections()
    owner = [w['sec'] for w in words]
    starts = [0.0] + [round(words[owner.index(si)]['s'] - SECTION_LEAD, 2) for si in range(1, len(secs))]
    lengths = [round((starts[i + 1] if i + 1 < len(starts) else total) - starts[i], 2) for i in range(len(secs))]
    per = [[] for _ in secs]
    for w, si in zip(words, owner):
        per[si].append([w['w'], round(w['s'] - starts[si], 2), round(w['e'] - starts[si], 2)])
    os.makedirs(os.path.dirname(TIMING), exist_ok=True)
    with open(TIMING, 'w', encoding='utf-8') as f:
        f.write('// Generated by scripts/build-temperature-audio.py — word timings per section (seconds from section start).\n')
        f.write('export const TITLES = ' + json.dumps([t for _, t, _ in secs], ensure_ascii=False) + ';\n')
        f.write('export const OFFSETS = ' + json.dumps(starts) + ';\n')
        f.write('export const LENGTHS = ' + json.dumps(lengths) + ';\n')
        f.write(f'export const FILM_DURATION = {round(total, 2)};\n')
        f.write('export const WORDS = ' + json.dumps(per, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('section starts', starts)


if __name__ == '__main__':
    if '--timing-only' in sys.argv:
        write_timing()
    else:
        main()
