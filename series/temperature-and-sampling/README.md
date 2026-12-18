# Deep Dive 04 — Why AI Gives Different Answers (Temperature and Sampling)

Animated explainer synced to the narration. It has ten sections and runs about 15 minutes.
Script: `docs/series-planning/temperature-narrator-script.md` (v3). Every percentage on screen comes
from one fixed, illustrative score set (`scripts/temperature-example-numbers.py`, mirrored in `src/model.js`).

| # | Section | Starts | Length |
|---|---------|--------|--------|
| 1 | Same question, different answers | 0:00 | 1:04 |
| 2 | Scores, not answers | 1:04 | 1:02 |
| 3 | Turning scores into chances | 2:06 | 1:09 |
| 4 | Picking one: greedy or sampling | 3:14 | 1:16 |
| 5 | One pick changes the whole answer | 4:31 | 0:58 |
| 6 | The temperature dial | 5:28 | 1:38 |
| 7 | Why "temperature"? | 7:06 | 0:52 |
| 8 | Too cold, too hot | 7:58 | 1:19 |
| 9 | Cutting the tail: top-k and top-p | 9:17 | 3:02 |
| 10 | More than the dial | 12:19 | 2:40 |

To preview it, run `npm run dev` from the repository root and open `/series/temperature-and-sampling/`.
The player, captions, section rail and **Download MP4** panel work as in Deep Dive 03.

**Offline render (no open tab):** with the dev server running,
`node scripts/render-temperature-mp4.cjs` renders the film in parallel segments in headless Chromium and
muxes `film-mix.mp3` (options as in `scripts/render-llm-deep-dive-mp4.cjs`).

## Audio pipeline

The source narration is `public/series/temperature-and-sampling/audio/narration-v1.wav` (13:24).
It was read at about 162 words per minute with almost no pauses, so pauses are added rather than re-recorded:

```bash
pip install pocketsphinx scipy pedalboard
python3 scripts/build-temperature-audio.py      # → audio/film.mp3 and src/timing-data.js
```

- Forced alignment of the raw take against the script (`scripts/align_temperature.py`, text from
  `scripts/temperature_script_text.py`).
- The voice itself is left at its original speed. A 93 % time-stretch was tried and sounded processed;
  `VOICE_SPEED=0.93` still enables it (Rubber Band via `pedalboard`).
- Silence inserted from the script structure: ≥ 0.85 s after sentences, ≥ 1.3 s after paragraphs,
  the script's `HOLD ~N s` cues honoured (1.6–2.6 s), 2.2 s between sections.
- The finished mp3 is aligned again, so the word timings in `src/timing-data.js` have no drift.

Result: 14:59, about 143 words per minute overall.

## Music and sound effects

```bash
node scripts/export-temperature-sfx-marks.cjs   # wheel landings / clicks / snips → src/sfx-marks.json (needs the dev server)
python3 scripts/build-temperature-music.py      # → audio/film-mix.mp3 (voice + music + effects)
```

Same synthesized pad / sparkle / rhythm / transition design as Deep Dive 03, plus:

- **The groove follows the temperature on screen.** When the dial is turned down, the cold particles
  settle, or the cold panel writes, the rhythm is tight and sparse; when it is hot it loosens, with stray
  ticks and timing jitter.
- **Wheel sounds:** a slowing ratchet and a soft pop on every wheel landing, blips for the
  one-spin-per-token run, clicks on "regenerate", and scissor snips for top-k / top-p.
  Sections record these moments with `cue.mark(kind, t)`, so the sounds stay locked to the animation.
- Like / subscribe / bell clicks at the end, as in Deep Dive 03.

## Layout notes

- Each section is `src/sN.js`: a deterministic function of the section time, cued to spoken words
  (`cue.at(phrase)`), so seeking and frame-by-frame export always give the same frame.
- Shared parts for this episode live in `src/kit4.js` (prize wheel, 100 % strip, temperature gauge,
  chat window, typing panel); generic parts come from `src/kit.js` / `src/engine.js`.
- A slow camera drift (≤ 1.2 % zoom, a few pixels of pan) keeps every frame alive while the narrator
  talks over a finished diagram.
