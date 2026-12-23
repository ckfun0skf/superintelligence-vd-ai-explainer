# Short — Build a machine that thinks like a human

Vertical 3D short (1080×1920, 30 fps, 2:15) on how an LLM is built. Companion to [Deep Dive 03 — Inside a Language Model](../llm-deep-dive/).
Script and storyboard: [`script.md`](./script.md). Narration sent to Manus: [`narration-for-manus.md`](./narration-for-manus.md).

Preview: `npm run dev` at the repository root, then open `/series/llm-short/`.

## How it is built

It shares the world, helpers, captions, sound design and exporter of the [Snake short](../nn-short-snake/) and adds:

- `src/look.js`: time of day (morning → day/night time-lapse → sunset → night → dusk), the dark "inside the machine" set, and bloom.
- `src/parts.js`: word blocks, the machine's face, the glass head, the four tower storeys, number ribbons, dials.
- `src/meadow.js`: the river bank world and the savings bank that lands on it.
- `src/scenes.js`: all beats, keyed to spoken words. `INSIDE` lists the windows that play inside the machine; the iris in
  `src/main.js` closes and opens at each edge.

All token IDs, scores and percentages on screen are illustrative.

## Phone safe area

Tall phones crop about 3% off each side, and the Shorts buttons cover the right edge below the middle. Captions therefore stay within
750 px around the centre, and the camera is 6% wider than the scene layout. Nothing in the picture is clickable in Shorts: set Deep Dive 03
as the "related video" in YouTube Studio; the end-card arrow points to where that link appears.

## Rebuild

```bash
python3 scripts/build-llm-short-audio.py        # Manus WAV → voice.mp3 + src/timing-data.js
node scripts/export-llm-short-sfx-marks.cjs     # effect moments (needs `npx vite --host 127.0.0.1 --port 5173`)
python3 scripts/build-llm-short-music.py        # → film-mix.mp3 (about −14 LUFS)
node scripts/render-llm-short-mp4.cjs --jobs 3 --segments 12   # → out/llm-short-1080x1920.mp4
```
