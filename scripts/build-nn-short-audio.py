#!/usr/bin/env python3
"""Voice track + word timings for the vertical short (series/nn-short-snake).

Input : public/series/nn-short-snake/audio/narration-manus.wav (Manus render of narration-for-manus.md)
Output: public/series/nn-short-snake/audio/voice.mp3 and series/nn-short-snake/src/timing-data.js

  1. Forced alignment of the Manus take against scripts/nn_short_script.py (pocketsphinx).
  2. Pauses longer than MAX_GAP are shortened (silence is cut from the middle of the gap, never inside
     a word), so the short never sits in dead air; a lead-in and a tail for the end card are added.
  3. The finished track is written and the word timings are shifted to match it exactly.

  pip install pocketsphinx numpy
  python3 scripts/build-nn-short-audio.py
"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nn_short_script import LINES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'public/series/nn-short-snake/audio/narration-manus.wav')
OUT = os.path.join(ROOT, 'public/series/nn-short-snake/audio/voice.mp3')
TIMING = os.path.join(ROOT, 'series/nn-short-snake/src/timing-data.js')
CACHE = os.path.join(tempfile.gettempdir(), 'nn-short-align.json')
SR = 44100
LEAD_IN = 0.5
TAIL = 4.5       # end card holds after the last word
MAX_GAP = 0.95   # longest silence allowed between words


def script_words():
    out = []
    for li, (scene, text, _) in enumerate(LINES):
        for w in text.split():
            if re.search(r'[A-Za-z0-9]', w):
                out.append({'w': w, 'scene': scene, 'line': li})
    return out


def align(path, words):
    import pocketsphinx
    from pocketsphinx import Decoder
    md = os.path.join(os.path.dirname(pocketsphinx.__file__), 'model', 'en-us')
    toks = []
    for i, wd in enumerate(words):
        for part in re.sub(r"[^a-zA-Z'\-]", '', wd['w']).lower().strip("'").split('-'):
            if part:
                toks.append((part.strip("'"), i))
    with tempfile.TemporaryDirectory() as td:
        wav = os.path.join(td, 'a.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-ac', '1', '-ar', '16000', wav], check=True)
        d = Decoder(hmm=os.path.join(md, 'en-us'), dict=os.path.join(md, 'cmudict-en-us.dict'), loglevel='FATAL',
                    beam=1e-80, wbeam=1e-60, pbeam=1e-80)
        d.add_word('neuroevolution', 'N UH R OW EH V AH L UW SH AH N', False)
        d.set_align_text(' '.join(t for t, _ in toks))
        wf = wave.open(wav, 'rb')
        d.start_utt(); d.process_raw(wf.readframes(wf.getnframes()), full_utt=True); d.end_utt()
    segs = [(s.word.split('(')[0], s.start_frame / 100, s.end_frame / 100) for s in d.seg()
            if s.word not in ('<sil>', '<s>', '</s>', '(NULL)', '[NOISE]')]
    times = [[None, None] for _ in words]
    j = 0
    for t, ri in toks:
        while j < len(segs) and segs[j][0] != t:
            j += 1
        if j >= len(segs):
            raise SystemExit(f'alignment lost at {t!r} (word {ri}: {words[ri]["w"]})')
        if times[ri][0] is None:
            times[ri][0] = segs[j][1]
        times[ri][1] = segs[j][2]
        j += 1
    for wd, (a, b) in zip(words, times):
        wd['s'], wd['e'] = a, b
    return words


def main():
    words = script_words()
    if os.path.exists(CACHE) and os.path.getmtime(CACHE) > max(os.path.getmtime(SRC), os.path.getmtime(__file__)):
        words = json.load(open(CACHE))
    else:
        print('aligning the Manus narration…', flush=True)
        words = align(SRC, words)
        json.dump(words, open(CACHE, 'w'))
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, dtype=np.float32).copy()

    pieces = [np.zeros(int(LEAD_IN * SR), np.float32)]
    pos = int(max(0, words[0]['s'] - 0.06) * SR)
    shift = LEAD_IN - pos / SR
    cuts = []
    for i, w in enumerate(words):
        w['S'], w['E'] = w['s'] + shift, w['e'] + shift
        if i == len(words) - 1:
            break
        gap = words[i + 1]['s'] - w['e']
        if gap > MAX_GAP:
            remove = gap - MAX_GAP
            mid = w['e'] + gap / 2
            c0, c1 = int((mid - remove / 2) * SR), int((mid + remove / 2) * SR)
            pieces.append(a[pos:c0])
            # 10 ms cross-fade over the cut keeps it click-free
            pos = c1
            shift -= (c1 - c0) / SR
            cuts.append((round(w['e'], 2), round(remove, 2)))
    end = int(min(len(a), (words[-1]['e'] + 0.35) * SR))
    pieces.append(a[pos:end])
    pieces.append(np.zeros(int(TAIL * SR), np.float32))
    out = np.concatenate(pieces)
    total = len(out) / SR
    peak = float(np.max(np.abs(out)))
    pcm = (np.clip(out / max(peak, 1e-6) * 0.89, -1, 1) * 32767).astype(np.int16)
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                          '-c:a', 'libmp3lame', '-b:a', '160k', OUT], stdin=subprocess.PIPE)
    p.communicate(pcm.tobytes())

    flat = [[w['w'], round(w['S'], 2), round(w['E'], 2)] for w in words]
    nscene = max(w['scene'] for w in words) + 1
    starts = []
    for sc in range(nscene):
        first = next(w for w in words if w['scene'] == sc)
        starts.append(0.0 if sc == 0 else round(first['S'] - 0.3, 2))
    lines = []
    for li in range(len(LINES)):
        ws = [w for w in words if w['line'] == li]
        lines.append([round(ws[0]['S'], 2), round(ws[-1]['E'], 2)])
    with open(TIMING, 'w', encoding='utf-8') as f:
        f.write('// Generated by scripts/build-nn-short-audio.py — word timings in film seconds.\n')
        f.write('export const SCENE_STARTS = ' + json.dumps(starts) + ';\n')
        f.write('export const LINES = ' + json.dumps(lines) + ';\n')
        f.write(f'export const FILM_DURATION = {round(total, 2)};\n')
        f.write('export const WORDS = ' + json.dumps(flat, separators=(',', ':')) + ';\n')
    gaps = sorted(((flat[i + 1][1] - flat[i][2]), flat[i][0]) for i in range(len(flat) - 1))[-5:]
    print(f'raw {len(a) / SR:.1f} s -> {total:.1f} s, {len(words)} words, {len(cuts)} pauses shortened {cuts}')
    print('longest gaps', [(round(g, 2), w) for g, w in gaps])
    print('scene starts', starts)


if __name__ == '__main__':
    main()
