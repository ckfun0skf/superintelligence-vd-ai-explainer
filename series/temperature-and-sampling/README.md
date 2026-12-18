# Deep Dive 04 — Why AI Gives Different Answers (Temperature and Sampling)

Animated explainer synced to the narration. It has ten sections and runs about 15.9 minutes.
Script: `docs/series-planning/temperature-narrator-script.md` (v3). Every percentage on screen comes
from one fixed, illustrative score set (`scripts/temperature-example-numbers.py`, mirrored in `src/model.js`).

| # | Section | Starts | Length |
|---|---------|--------|--------|
| 1 | Same question, different answers | 0:00 | 1:06 |
| 2 | Scores, not answers | 1:06 | 1:05 |
| 3 | Turning scores into chances | 2:12 | 1:12 |
| 4 | Picking one: greedy or sampling | 3:24 | 1:20 |
| 5 | One pick changes the whole answer | 4:45 | 1:00 |
| 6 | The temperature dial | 5:46 | 1:43 |
| 7 | Why "temperature"? | 7:29 | 0:54 |
| 8 | Too cold, too hot | 8:24 | 1:24 |
| 9 | Cutting the tail: top-k and top-p | 9:48 | 3:12 |
| 10 | More than the dial | 13:01 | 2:50 |

To preview it, run `npm run dev` from the repository root and open `/series/temperature-and-sampling/`.
The player, captions, section rail and **Download MP4** panel work as in Deep Dive 03.

**Offline render (no open tab):** with the dev server running,
`node scripts/render-temperature-mp4.cjs` renders the film in parallel segments in headless Chromium and
muxes `film-mix.mp3` (options as in `scripts/render-llm-deep-dive-mp4.cjs`).

## Audio pipeline

The source narration is `public/series/temperature-and-sampling/audio/narration-v1.wav` (13:24).
It was read at about 162 words per minute with almost no pauses, so it is reshaped rather than re-recorded:

```bash
pip install pocketsphinx scipy pedalboard
python3 scripts/build-temperature-audio.py      # → audio/film.mp3 and src/timing-data.js
```

- Forced alignment of the raw take against the script (`scripts/align_temperature.py`, text from
  `scripts/temperature_script_text.py`).
- Time-stretch to 93 % speed (Rubber Band via `pedalboard`, pitch kept).
- Silence inserted from the script structure: ≥ 0.85 s after sentences, ≥ 1.3 s after paragraphs,
  the script's `HOLD ~N s` cues honoured (1.6–2.6 s), 2.2 s between sections.
- The finished mp3 is aligned again, so the word timings in `src/timing-data.js` have no drift.

Result: 15:52, about 135 words per minute overall (the same pace as Deep Dive 03).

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
