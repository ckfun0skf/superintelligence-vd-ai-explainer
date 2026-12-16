# Deep Dive 03 — Inside a Language Model

Animated explainer synced to the narration. It has ten sections and runs about 23.5 minutes.

| # | Section | Starts | Length |
|---|---------|--------|--------|
| 1 | One job: the next token | 0:00 | 1:11 |
| 2 | The tokenizer: cutting text into pieces | 1:11 | 1:09 |
| 3 | How a tokenizer is trained | 2:20 | 3:13 |
| 4 | Embeddings: turning a token into a list of numbers | 5:33 | 6:25 |
| 5 | The Transformer: letting tokens look at each other | 11:57 | 4:12 |
| 6 | How the whole thing is trained | 16:09 | 2:27 |
| 7 | Why one model can do so many things | 18:36 | 1:17 |
| 8 | From text predictor to assistant | 19:53 | 0:46 |
| 9 | When the next token is a command | 20:38 | 1:41 |
| 10 | The big picture | 22:19 | 1:08 |

To preview it, run `npm run dev` from the repository root and open `/series/llm-deep-dive/`.
- The section rail jumps to each section.
- Captions show below the frame, not inside it.
- The **Download MP4** panel renders the whole film in the browser (WebCodecs + mp4-muxer), as in Part 02.
  Each frame's SVG is serialised without the elements that are invisible in that frame (display:none,
  opacity 0, hidden leaves), which makes the markup ~14x smaller and the export about 2x faster;
  frames whose stage did not change reuse the previous decoded image (about 1 in 5 frames).
- **Offline render (no open tab):** with the dev server running, `node scripts/render-llm-deep-dive-mp4.cjs`
  drives the same exporter in headless Chromium, renders the film in parallel segments
  (`?exportStart=&exportFrames=&exportBitrate=`), then joins them with ffmpeg (x264 CRF 18) and muxes
  `film-mix.mp3`. Options: `--jobs`, `--segments`, `--out`, `--crf`, `--frames` (test with the first N frames).

## Audio pipeline

The source narration is `public/series/llm-deep-dive/audio/narration-v2.1.wav` (24:07, recorded from the v2.1 script).

```bash
python3 scripts/build-llm-deep-dive-audio.py   # tightens long pauses → audio/film.mp3
pip install pocketsphinx
python3 scripts/align-llm-deep-dive.py         # word timings → src/timing-data.js
```

**Pause tightening:**
- Any silence longer than 1.5 s is shortened to `1.5 + 0.3 × (extra)`, capped at 2.4 s.
- Each cut uses a 30 ms crossfade.
- This removes about 40 s, so the film runs 23:27 instead of 24:07.

**Alignment:** forced alignment of the tightened audio against the script text (`scripts/llm_script_text.py` parses the script).
- The aligner writes per-section word timings.
- It places each section boundary in the silence before that section's first word.

## Background music

```bash
pip install numpy scipy pedalboard
python3 scripts/build-llm-deep-dive-music.py   # → audio/film-mix.mp3 (voice + music)
```

The music is synthesized from scratch, deterministically, with numpy and scipy. Spotify's open-source `pedalboard` adds the reverb, chorus, delay and limiter.

- **Harmony:** each section has its own four-chord progression of warm extended chords, played as a slow-breathing pad.
- **Rhythm:** a quiet groove (soft kick, hats, data-like ticks, shaker, pitched blips) on the arpeggio's 96 bpm grid. Each section has its own pattern, loosely matching the topic: clicky ticks for the tokenizer, a sparse pulse for embeddings, syncopation for attention, a steady pulse for training, glitchy blips for tool calls, and a fuller groove for the big picture. It fades in after each section's impact and drops out before the next transition.
- **Texture:** a sparse FM "sparkle" arpeggio with a ping-pong delay adds a light tech feel.
- **Transitions:** at every section boundary there is a soft riser, a low impact and a shimmer.
- **Ducking:**
  - The music sits about 11 dB under the voice.
  - It ducks a further 9 dB whenever the narrator speaks, using a look-ahead envelope.
  - A presence dip around 2.6 kHz keeps the voice clear.
- **Player:** the ♪ button switches between `film-mix.mp3` and the voice-only `film.mp3` without losing your place.

## How the animation is built

The stage is a 1920×1080 SVG over a subtle Three.js particle background.
- `src/s1.js` … `src/s10.js` each build their objects once and return `update(t)`. `update(t)` is a pure function of section-local time, so seeking, pausing and export always give identical frames.
- Shared parts live in `src/kit.js`: token tiles, the `?` slot, score bars, the model box, weight grids, vector strips and icons.
- The engine is in `src/engine.js`.

Visual beats are keyed to spoken phrases, e.g. `cue.at('Each ID picks')`. If the narration changes, re-run the aligner and the animation follows. A phrase missing from the new script throws an error on load.

## QA hooks

- `window.renderAt(seconds, sectionIndex)` renders a section-local time.
- `window.chapterDurations` and `window.filmDuration` give the lengths.

## Status

- All ten sections are animated.
- Automated sweep, every 1 s across all sections:
  - no runtime errors;
  - no visible text leaves the frame;
  - repeated seeks give identical visible frames.
- `npx vite build` passes.
- Pending: viewing review with the user, then a final MP4 render.

## YouTube upload kit

`youtube/` holds the cover image (`thumbnail.png`, rendered from `thumbnail.html` by `render-thumbnail.cjs`) and `metadata.md`, which has the title, description with chapters, and tags.
