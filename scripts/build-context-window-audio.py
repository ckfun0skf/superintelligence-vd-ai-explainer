#!/usr/bin/env python3
"""Build the Deep Dive 05 (context window & memory) voice track and its word timings.

The Manus take (context-window-narration-v1.wav, 20:42) already has real pauses, so this script only evens them out:
  1. aligns the raw narration to the script (pocketsphinx, a few minutes; cached in the system temp dir),
  2. lengthens gaps that are too short for the picture (sentence / paragraph / HOLD / section) and trims dead air
     that no HOLD asks for. Silence is added or removed in the middle of a gap, never inside a word,
  3. writes film.mp3, aligns that file again and writes series/context-window/src/timing-data.js from it.

The voice itself is never stretched. Requires ffmpeg, numpy, pocketsphinx.
Usage: python3 scripts/build-context-window-audio.py [--timing-only]
"""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from context_window_script_text import sections, ROOT  # noqa: E402
from align_temperature import align  # noqa: E402

AUDIO = os.path.join(ROOT, 'public/series/context-window/audio')
SRC = os.path.join(AUDIO, 'context-window-narration-v1.wav')
OUT = os.path.join(AUDIO, 'film.mp3')
TIMING = os.path.join(ROOT, 'series/context-window/src/timing-data.js')
CACHE = os.path.join(tempfile.gettempdir(), 'context-window-raw-align.json')
FINAL_CACHE = os.path.join(tempfile.gettempdir(), 'context-window-film-align.json')
SR = 24000

LEAD_IN, TAIL = 1.4, 3.5
MIN = {None: 0, 'sent': 0.6, 'para': 1.15, 'sec': 2.3}   # shortest pause after a word that ends a …
MAX = {None: 0.9, 'sent': 1.15, 'para': 1.5, 'sec': 2.6}  # longest pause without a HOLD
SECTION_LEAD = 1.2      # part of a section gap that belongs to the next section (its intro)

SPOKEN = {'chatgpt': 'chatgpt', 'kv': 'k v'}
EXTRA = {'anthropic': 'AE N TH R AA P IH K', "app's": 'AE P S', 'chatbots': 'CH AE T B AA T S', "claude's": 'K L AO D Z',
         'cosine': 'K OW S AY N', 'embeddings': 'EH M B EH D IH NG Z', "mia's": 'M IY AH Z'}


def hold_pause(n):
    return min(2.7, max(1.6, 0.55 * n + 0.3))


def find_section_gaps(path, secs):
    """Middle of the long silence before each section: the long gaps closest to where the word count puts them."""
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', '8000', '-'])
    a = np.frombuffer(raw, dtype=np.float32)
    rms = np.sqrt(np.mean(a[:len(a) // 80 * 80].reshape(-1, 80) ** 2, axis=1))  # 10 ms frames
    quiet = np.concatenate([[0], (rms < 0.006).astype(int), [0]])
    d = np.diff(quiet)
    runs = [(s / 100, e / 100) for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if e - s >= 150]
    n = [sum(len(p['text'].split()) for p in ps) for _, _, ps in secs]
    total, cuts, lo = len(a) / 8000, [], 0
    for i in range(1, len(secs)):
        want = (cuts[-1] if cuts else 0) + (total - (cuts[-1] if cuts else 0)) * n[i - 1] / sum(n[i - 1:])
        # prefer long silences, close to the expected place
        s, e = max((r for r in runs if r[0] > lo + 10), key=lambda r: (r[1] - r[0]) - abs((r[0] + r[1]) / 2 - want) / 8)
        cuts.append(float((s + e) / 2)); lo = e
    return cuts, total


def align_part(job):
    path, sec, i, a, b = job
    with tempfile.TemporaryDirectory() as td:
        part = os.path.join(td, 'p.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', path, '-af', 'apad=pad_dur=0.6', '-ac', '1', '-ar', '16000', part], check=True)
        try:
            ws = align(part, SPOKEN, [sec], EXTRA)
        except SystemExit as e:
            raise RuntimeError(f'section {i + 1}: {e}')
    for w in ws:
        w['s'] += a; w['e'] += a; w['sec'] = i
    return ws


def aligned(path, cache):
    """Forced alignment, one section at a time in parallel (one 20-minute pass takes far too long)."""
    if os.path.exists(cache) and os.path.getmtime(cache) > os.path.getmtime(path):
        return json.load(open(cache))
    secs = sections()
    cuts, total = find_section_gaps(path, secs)
    print('aligning', os.path.basename(path), 'section gaps at', [round(c, 1) for c in cuts], flush=True)
    edges = [0, *cuts, total]
    with ProcessPoolExecutor(4) as ex:
        parts = list(ex.map(align_part, [(path, sec, i, edges[i], edges[i + 1]) for i, sec in enumerate(secs)]))
    words = [w for p in parts for w in p]
    json.dump(words, open(cache, 'w'))
    return words


def main():
    words = aligned(SRC, CACHE)
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, dtype=np.float32).copy()
    pos = int(max(0, words[0]['s'] - 0.05) * SR)
    pieces = [np.zeros(int(LEAD_IN * SR), np.float32)]
    added = cut = 0
    for w, nxt in zip(words, words[1:]):
        gap = nxt['s'] - w['e']
        lo, hi = MIN[w['end']], MAX[w['end']]
        if w['hold']:
            lo = hi = hold_pause(w['hold'])
            if w['end'] == 'sec':
                lo = hi = max(lo + 1.0, 2.6)
        target = min(max(gap, lo), hi)
        mid = (w['e'] + nxt['s']) / 2
        if target > gap + 0.01:
            # insert at the quietest point of the middle half of the gap
            g0, g1 = int((w['e'] + gap * 0.25) * SR), int((w['e'] + gap * 0.75) * SR)
            at = int(mid * SR)
            if g1 - g0 > 480:
                at = g0 + int(np.argmin(np.convolve(np.abs(a[g0:g1]), np.ones(240) / 240, mode='same')))
            pieces += [a[pos:at], np.zeros(int((target - gap) * SR), np.float32)]
            pos = at; added += target - gap
        elif target < gap - 0.01:
            half = (gap - target) / 2
            pieces.append(a[pos:int((mid - half) * SR)])
            pos = int((mid + half) * SR); cut += gap - target
    end = int(min(len(a), (words[-1]['e'] + 0.5) * SR))
    out = np.concatenate(pieces + [a[pos:end], np.zeros(int(TAIL * SR), np.float32)])
    pcm = (np.clip(out / max(float(np.max(np.abs(out))), 1e-6) * 0.89, -1, 1) * 32767).astype(np.int16)
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                          '-c:a', 'libmp3lame', '-b:a', '160k', '-ar', '44100', OUT], stdin=subprocess.PIPE)
    p.communicate(pcm.tobytes())
    print(f'raw {len(a) / SR:.1f} s -> {len(out) / SR:.1f} s (+{added:.1f} / -{cut:.1f}), {len(words)} words, {len(words) / len(out) * SR * 60:.0f} wpm')
    write_timing()


def write_timing():
    words = aligned(OUT, FINAL_CACHE)
    total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]))
    secs = sections()
    owner = [w['sec'] for w in words]
    starts = [0.0] + [round(words[owner.index(i)]['s'] - SECTION_LEAD, 2) for i in range(1, len(secs))]
    lengths = [round((starts + [total])[i + 1] - starts[i], 2) for i in range(len(secs))]
    per = [[] for _ in secs]
    for w, si in zip(words, owner):
        per[si].append([w['w'], round(w['s'] - starts[si], 2), round(w['e'] - starts[si], 2)])
    os.makedirs(os.path.dirname(TIMING), exist_ok=True)
    with open(TIMING, 'w', encoding='utf-8') as f:
        f.write('// Generated by scripts/build-context-window-audio.py: word timings per section (seconds from section start).\n')
        for k, v in [('TITLES', [t for _, t, _ in secs]), ('OFFSETS', starts), ('LENGTHS', lengths), ('FILM_DURATION', round(total, 2))]:
            f.write(f'export const {k} = {json.dumps(v, ensure_ascii=False)};\n')
        f.write('export const WORDS = ' + json.dumps(per, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('section starts', starts, 'total', total)


if __name__ == '__main__':
    write_timing() if '--timing-only' in sys.argv else main()
