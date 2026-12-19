# Short — Build an AI that plays Snake

Vertical 3D short (1080×1920, 30 fps, 2:26), a companion to [Deep Dive 02 — How Neural Networks Work](../neural-networks/).
Script and storyboard: [`script.md`](./script.md). Narration text sent to Manus: [`narration-for-manus.md`](./narration-for-manus.md).

Preview: `npm run dev` at the repository root, then open `/series/nn-short-snake/`.

## How it is built

- **One Three.js world** (`src/world.js`): a sunny plaza (procedural sky with drifting clouds, paved floor,
  soft shadows, environment reflections). The parts use the Deep Dive 02 colours: teal network, amber dials, green for
  correct, red for "look here".
- **Scenes** are pure functions of film time, keyed to the spoken words (`cue.at('phrase')`), so seeking and
  frame-by-frame export always give the same frame:
  - `src/machine.js`: the machine, the measuring pole, nudging, a thousand tries, more inputs, the switch.
  - `src/network.js` (+ `src/netset.js`, instanced networks): layers → a neural network; only a score → a population;
    keep the best, copy and mutate; lucky winners and averaged rounds; the generation chart.
  - `src/snake.js` (+ `src/snakesim.js`, deterministic Snake games): the reveal; generation 1 / 10 / 30; what goes in and
    out of the network; the perfect game (a Hamiltonian cycle); the end card.
- **Camera:** every scene adds `ctx.shot(t, duration, position, lookAt)` moves; `src/main.js` chains them with easing
  plus a slow drift, so no frame is ever still.
- **Captions** are burned in on an SVG overlay in the reference style (1–3 words, bold uppercase, yellow with a dark
  outline, at y = 1500), auto-shrunk to fit the width.

## Audio

```bash
pip install pocketsphinx numpy scipy pedalboard
python3 scripts/build-nn-short-audio.py           # Manus WAV → audio/voice.mp3 + src/timing-data.js (pauses capped at 0.95 s)
node scripts/export-nn-short-sfx-marks.cjs        # effect moments from the page → src/sfx-marks.json (needs the dev server)
python3 scripts/build-nn-short-music.py           # → audio/film-mix.mp3 (voice + music + effects, about −13 LUFS)
```

The narration text lives in `scripts/nn_short_script.py` (kept in sync with `narration-for-manus.md`).

## Render the MP4

```bash
npx vite --host 127.0.0.1 --port 5173             # in another shell
node scripts/render-nn-short-mp4.cjs --jobs 3 --segments 9   # → out/nn-short-snake-1080x1920.mp4
```

The page's own WebCodecs exporter renders each segment in headless Chromium; ffmpeg joins them and muxes `film-mix.mp3`.
The **Download MP4** button on the preview page does the same in a desktop browser.
