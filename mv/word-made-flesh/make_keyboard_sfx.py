"""Keyboard sound for the cold open (shot c00), timed to clips/ai-chat.html.

The clip types the question with a fixed rhythm (keyTimes in ai-chat.html); this script
uses the same rule, so every click lands on a letter. It also adds the Enter key, a soft
"sent" blip and a quiet chime when the answer starts streaming.

    python3 make_keyboard_sfx.py                      # c00 with the default question
    python3 make_keyboard_sfx.py --prompt "..." --type-start 0.8 --type-end 3.5 --answer-start 4.8

Run it again whenever the c00 question or timing params change.
"""
import argparse
import re
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
PAT = [0, 0.35, 0.1, 0.5, 0.2, 0.45, 0.05, 0.3]   # must match PAT in ai-chat.html


def key_times(chars, ts, te):
    ws = [1 + PAT[k % 8] + (0.9 if c == " " else 0) + (0.8 if re.match(r"[,.?!\u2026]", c) else 0)
          for k, c in enumerate(chars)]
    total = sum(ws) or 1
    out, acc = [], 0.0
    for wv in ws:
        acc += wv
        out.append(ts + acc / total * (te - ts))
    return out


ROWS = ["`1234567890-=", "qwertyuiop[]", "asdfghjkl;'", "zxcvbnm,./"]
ROW_SHIFT = [0, 0.5, 0.75, 1.25]


def key_pan(c):
    c = c.lower()
    for r, row in enumerate(ROWS):
        if c in row:
            return (row.index(c) + ROW_SHIFT[r]) / 12 - 0.5
    return 0.0


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def low(x, cut):
    return sosfilt(butter(2, cut, btype="low", fs=SR, output="sos"), x)


def env(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def damped(freq, tau, length=0.12):
    n = int(length * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * env(n, tau)


def noise_burst(rng, tau, length=0.05):
    n = int(length * SR)
    return rng.standard_normal(n) * env(n, tau)


def keystroke(rng, kind="key"):
    """One mechanical key: the click going down, the bottom-out thock, the softer release."""
    v = 0.85 + 0.15 * rng.random()
    p = 1 + 0.08 * (rng.random() * 2 - 1)
    out = np.zeros(int(0.25 * SR))

    def add(sig, at):
        i = int(at * SR)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i]

    if kind == "key":
        add(band(noise_burst(rng, 0.0012), 2500, 7000) * 0.9, 0)
        add(damped(2100 * p, 0.007) * 0.18, 0)
        add(damped(260 * p, 0.018) * 0.55 + low(noise_burst(rng, 0.008, 0.12), 1400) * 0.35, 0.007)
        up = 0.07 + 0.04 * rng.random()
        add(band(noise_burst(rng, 0.002), 1500, 4500) * 0.28, up)
        add(damped(360 * p, 0.008) * 0.14, up)
    else:  # space, enter, shift: bigger keys, lower and longer, with a little stabiliser rattle
        f = {"space": 150, "enter": 190, "shift": 210}[kind]
        g = {"space": 1.05, "enter": 1.15, "shift": 0.6}[kind]
        add(band(noise_burst(rng, 0.0018), 1800, 6000) * 0.8 * g, 0)
        add((damped(f * p, 0.035, 0.2) * 0.7 + low(noise_burst(rng, 0.014, 0.2), 1000) * 0.45) * g, 0.009)
        add(band(noise_burst(rng, 0.0015), 2500, 6000) * 0.25 * g, 0.021)
        up = 0.09 + 0.04 * rng.random()
        add(band(noise_burst(rng, 0.0025), 1200, 4000) * 0.3 * g, up)
        add(damped(f * 1.4 * p, 0.012) * 0.18 * g, up)
    return out * v


def place(mix, sig, at, pan=0.0, gain=1.0):
    i = int(at * SR)
    j = min(mix.shape[0], i + len(sig))
    if j <= i:
        return
    left = np.cos((pan + 1) * np.pi / 4) * gain
    right = np.sin((pan + 1) * np.pi / 4) * gain
    mix[i:j, 0] += sig[: j - i] * left
    mix[i:j, 1] += sig[: j - i] * right


def blip(f0, f1, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    freq = f0 + (f1 - f0) * (t / length) ** 0.6
    phase = 2 * np.pi * np.cumsum(freq) / SR
    a = np.minimum(1, t / 0.004) * np.exp(-t / (length * 0.35))
    return np.sin(phase) * a


def chime(length=1.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.006)
    return a * (np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t / 0.55) * 0.6
                + np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t / 0.35) * 0.35
                + np.sin(2 * np.pi * 2637.0 * t) * np.exp(-t / 0.2) * 0.12)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", default="Has there ever been a mind greater than ours?")
    ap.add_argument("--type-start", type=float, default=0.8)
    ap.add_argument("--type-end", type=float, default=3.5)
    ap.add_argument("--answer-start", type=float, default=4.8)
    ap.add_argument("--duration", type=float, default=7.4)
    ap.add_argument("--out", default="audio/c00-keys.wav")
    a = ap.parse_args()

    rng = np.random.default_rng(1225)
    chars = list(a.prompt)
    te = max(a.type_start + 0.05, a.type_end)
    times = key_times(chars, a.type_start, te)
    send = te + 0.15
    mix = np.zeros((int(a.duration * SR), 2))

    for c, t in zip(chars, times):
        if c.isupper() or c in "?!:\"()":
            place(mix, keystroke(rng, "shift"), t - 0.055, -0.4, 0.7)
        kind = "space" if c == " " else "key"
        place(mix, keystroke(rng, kind), t - 0.004, key_pan(c) * 0.7)
    place(mix, keystroke(rng, "enter"), send - 0.03, 0.35, 1.0)
    place(mix, blip(620, 1150, 0.09) * 0.16, send + 0.02, 0.1)
    place(mix, chime() * 0.09, max(send + 0.45, a.answer_start), 0.0)

    # A small room around the desk
    ir_n = int(0.35 * SR)
    ir = low(np.random.default_rng(7).standard_normal(ir_n) * env(ir_n, 0.06), 5000)
    ir /= np.abs(ir).sum() / 6
    wet = np.stack([np.convolve(mix[:, ch], ir)[: mix.shape[0]] for ch in (0, 1)], axis=1)
    out = mix + 0.14 * wet
    fade = int(0.3 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    out *= 10 ** (-3 / 20) / max(1e-9, np.abs(out).max())   # peak at -3 dBFS

    pcm = (np.clip(out, -1, 1) * 32767).astype("<i2")
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"wrote {a.out}: {a.duration:.2f} s, {len(chars)} keys from {times[0]:.2f} s to {times[-1]:.2f} s, "
          f"enter at {send - 0.03:.2f} s, chime at {max(send + 0.45, a.answer_start):.2f} s")


if __name__ == "__main__":
    main()
