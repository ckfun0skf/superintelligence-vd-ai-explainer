#!/usr/bin/env python3
"""Tighten the long pauses in the LLM deep-dive narration.

Manus rendered the narration with long silences after the HOLD cues. The film's
animations keep moving through speech, so very long silences feel like dead
air. Every silence longer than KEEP seconds is shortened to
KEEP + SOFT * (extra), capped at CAP seconds. The cut is taken from the middle
of the silence with a short crossfade, so breaths and word tails are untouched.

Input:  public/series/llm-deep-dive/audio/narration-v2.1.wav
Output: public/series/llm-deep-dive/audio/film.mp3 (+ a 16 kHz WAV for alignment
        in the system temp dir, path printed).
Requires ffmpeg and numpy.
"""
import os, re, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'public/series/llm-deep-dive/audio/narration-v2.1.wav')
OUT = os.path.join(ROOT, 'public/series/llm-deep-dive/audio/film.mp3')
KEEP, SOFT, CAP = 1.5, 0.3, 2.4
SR = 24000


def silences():
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', 'silencedetect=noise=-40dB:d=0.9', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    return list(zip(st, en))


def main():
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    out, pos, removed, fade = [], 0, 0.0, int(0.03 * SR)
    for s, e in silences():
        d = e - s
        if d <= KEEP:
            continue
        keep = min(CAP, KEEP + SOFT * (d - KEEP))
        cut = d - keep
        mid = (s + e) / 2
        c0, c1 = int((mid - cut / 2) * SR), int((mid + cut / 2) * SR)
        seg = a[pos:c0].copy()
        tail = a[c1:c1 + fade]
        if len(seg) >= fade and len(tail) == fade:  # crossfade across the cut
            w = np.linspace(0, 1, fade)
            seg[-fade:] = seg[-fade:] * (1 - w) + tail * w
            c1 += fade
        out.append(seg)
        pos = c1
        removed += cut
    out.append(a[pos:])
    b = np.clip(np.concatenate(out), -32768, 32767).astype(np.int16)
    tmp = os.path.join(tempfile.gettempdir(), 'llm-film-16k.wav')
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                          '-c:a', 'libmp3lame', '-b:a', '160k', '-ar', '44100', OUT], stdin=subprocess.PIPE)
    p.communicate(b.tobytes())
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', OUT, '-ac', '1', '-ar', '16000', tmp], check=True)
    print(f'removed {removed:.1f} s; new length {len(b) / SR:.2f} s; alignment wav {tmp}')


if __name__ == '__main__':
    sys.exit(main())
