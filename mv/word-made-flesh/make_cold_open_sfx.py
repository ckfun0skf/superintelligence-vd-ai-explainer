"""Sound for the cold open (shot c00), timed to clips/ai-chat.html with intro "boot".

The clip's boot times (BOOT) and keystroke rhythm (keyTimes) are fixed; this script uses the
same numbers, so every sound lands on its picture:
  power button -> soft start-up swell -> mouse click on the AI app -> app opens -> the buddy
  pops out -> soft typing, one tap per letter -> Enter -> a "sent" blip -> a quiet chime
  when the answer starts.

    python3 make_cold_open_sfx.py
    python3 make_cold_open_sfx.py --prompt "..." --type-start 3.7 --type-end 6.0 --answer-start 7.3

Run it again whenever the c00 question or timing params change.
"""
import argparse
import re
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
PAT = [0, 0.35, 0.1, 0.5, 0.2, 0.45, 0.05, 0.3]   # must match PAT in ai-chat.html
BOOT = {"power": 0.3, "screenOn": 0.45, "click": 2.7, "open": 2.8, "buddy": 3.1}   # must match BOOT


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


def low(x, cut):
    return sosfilt(butter(2, cut, btype="low", fs=SR, output="sos"), x)


def env(n, tau, attack=0.0004):
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-t / tau)


def damped(freq, tau, length=0.1):
    n = int(length * SR)
    return np.sin(2 * np.pi * freq * np.arange(n) / SR) * env(n, tau, 0.0008)


def burst(rng, tau, length=0.05, attack=0.0004):
    n = int(length * SR)
    return rng.standard_normal(n) * env(n, tau, attack)


def put(buf, sig, at):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    if j > i >= 0:
        buf[i:j] += sig[: j - i]


def soft_key(rng, kind="key"):
    """A soft laptop-style key: a muted tap and a low body, no bright click."""
    v = 0.8 + 0.2 * rng.random()
    p = 1 + 0.07 * (rng.random() * 2 - 1)
    out = np.zeros(int(0.2 * SR))
    if kind == "key":
        put(out, low(burst(rng, 0.0018, 0.03), 2200) * 0.5, 0)
        put(out, damped(200 * p, 0.012, 0.08) * 0.45, 0.003)
        put(out, low(burst(rng, 0.006, 0.05), 800) * 0.35, 0.003)
        put(out, low(burst(rng, 0.0015, 0.02), 1800) * 0.12, 0.075 + 0.03 * rng.random())
    else:  # space or enter: a little bigger and lower
        f, g = (135, 0.9) if kind == "space" else (160, 1.0)
        put(out, low(burst(rng, 0.0025, 0.04), 1800) * 0.5 * g, 0)
        put(out, damped(f * p, 0.022, 0.12) * 0.55 * g, 0.004)
        put(out, low(burst(rng, 0.01, 0.08), 700) * 0.4 * g, 0.004)
        put(out, low(burst(rng, 0.002, 0.02), 1500) * 0.14 * g, 0.09 + 0.03 * rng.random())
    return out * v


def power_button(rng):
    out = np.zeros(int(0.2 * SR))
    put(out, damped(105, 0.03, 0.15) * 0.6, 0)
    put(out, low(burst(rng, 0.003, 0.03), 1500) * 0.35, 0)
    return out


def startup_swell(length=2.6):
    """A soft, warm major-ninth swell for the screen coming on (an original sound, not any OS chime)."""
    n = int(length * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.35) ** 2 * np.exp(-np.maximum(0, t - 0.35) / 0.9)
    sig = np.zeros(n)
    for f, g in ((293.66, 0.5), (440.0, 0.4), (659.25, 0.28), (739.99, 0.22), (1174.66, 0.08)):
        sig += g * (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.003 * t))
    return low(sig * a, 2500)


def mouse_click(rng):
    out = np.zeros(int(0.15 * SR))
    put(out, low(burst(rng, 0.0012, 0.02), 3000) * 0.6 + damped(1100, 0.004, 0.02) * 0.2, 0)
    put(out, low(burst(rng, 0.001, 0.02), 2500) * 0.3, 0.07)
    return out


def app_open(rng, length=0.4):
    n = int(length * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.12) / 0.09)
    whoosh = low(rng.standard_normal(n) * a, 1400) * 0.5
    freq = 520 + 300 * np.minimum(1, t / 0.08)
    pop = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / 0.05) * 0.5
    return whoosh + pop


def bloop(length=0.25):
    """A cute rising 'bloop' for the buddy popping out."""
    n = int(length * SR)
    t = np.arange(n) / SR
    freq = 480 + 520 * (1 - np.exp(-t / 0.05)) + 12 * np.sin(2 * np.pi * 18 * t)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    a = np.minimum(1, t / 0.006) * np.exp(-t / 0.07)
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * a


def blip(f0, f1, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    freq = f0 + (f1 - f0) * (t / length) ** 0.6
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / (length * 0.35))


def chime(length=1.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    a = np.minimum(1, t / 0.008)
    return a * (np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t / 0.55) * 0.6
                + np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t / 0.35) * 0.3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", default="Has there ever been a mind greater than ours?")
    ap.add_argument("--type-start", type=float, default=3.7)
    ap.add_argument("--type-end", type=float, default=6.0)
    ap.add_argument("--answer-start", type=float, default=7.3)
    ap.add_argument("--duration", type=float, default=9.8)
    ap.add_argument("--out", default="audio/c00-cold-open.wav")
    a = ap.parse_args()

    rng = np.random.default_rng(1225)
    n = int(a.duration * SR)
    keys = np.zeros((n, 2))
    fx = np.zeros((n, 2))

    def place(buf, sig, at, pan=0.0, gain=1.0):
        i = int(at * SR)
        j = min(n, i + len(sig))
        if j > i >= 0:
            buf[i:j, 0] += sig[: j - i] * np.cos((pan + 1) * np.pi / 4) * gain
            buf[i:j, 1] += sig[: j - i] * np.sin((pan + 1) * np.pi / 4) * gain

    chars = list(a.prompt)
    te = max(a.type_start + 0.05, a.type_end)
    times = key_times(chars, a.type_start, te)
    send = te + 0.15
    answer_at = max(send + 0.45, a.answer_start)
    for c, t in zip(chars, times):
        place(keys, soft_key(rng, "space" if c == " " else "key"), t - 0.004, key_pan(c) * 0.5)
    place(keys, soft_key(rng, "enter"), send - 0.03, 0.25)

    place(fx, power_button(rng), BOOT["power"], 0.0, 0.63)
    place(fx, startup_swell(), BOOT["screenOn"], 0.0, 0.28)
    place(fx, mouse_click(rng), BOOT["click"] - 0.01, 0.15, 0.8)
    place(fx, app_open(rng), BOOT["open"], 0.0, 0.6)
    place(fx, bloop(), BOOT["buddy"] + 0.05, -0.3, 0.21)
    place(fx, blip(620, 1150, 0.09), send + 0.02, 0.1, 0.07)
    place(fx, chime(), answer_at, 0.0, 0.24)

    # Keys sit well under the music level that follows: peak about -14 dBFS, soft and close.
    keys *= 10 ** (-14 / 20) / max(1e-9, np.abs(keys).max())
    mix = keys + fx * 10 ** (-12 / 20)

    # A small room
    ir_n = int(0.3 * SR)
    ir = low(np.random.default_rng(7).standard_normal(ir_n) * env(ir_n, 0.05), 4000)
    ir /= np.abs(ir).sum() / 6
    wet = np.stack([np.convolve(mix[:, ch], ir)[:n] for ch in (0, 1)], axis=1)
    out = mix + 0.12 * wet
    fade = int(0.3 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]

    pcm = (np.clip(out, -1, 1) * 32767).astype("<i2")
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    peak = 20 * np.log10(max(1e-9, np.abs(out).max()))
    print(f"wrote {a.out}: {a.duration:.2f} s, peak {peak:.1f} dBFS, {len(chars)} keys "
          f"{times[0]:.2f}-{times[-1]:.2f} s, enter {send - 0.03:.2f} s, chime {answer_at:.2f} s")


if __name__ == "__main__":
    main()
