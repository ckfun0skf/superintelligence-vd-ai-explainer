# Deep Dive 05: Why AI Forgets (The Context Window and Memory)

Animated explainer synced to the narration. It has fourteen sections and runs 21:26.
Script: `docs/series-planning/context-window-narrator-script.md` (v7). Plan: `docs/series-planning/05-context-window-and-memory-plan.md`.
The chats, attention percentages, odds and similarity scores on screen are invented examples.

| # | Section | Starts | Length |
|---|---------|--------|--------|
| 1 | The peanut mystery | 0:00 | 0:53 |
| 2 | The expert at the desk | 0:53 | 1:10 |
| 3 | What's on the desk? | 2:03 | 0:46 |
| 4 | One small piece at a time | 2:50 | 2:04 |
| 5 | How one word finds another | 4:55 | 2:01 |
| 6 | The trick behind the memory | 6:57 | 1:12 |
| 7 | The formula with no memory | 8:09 | 2:12 |
| 8 | How big is the desk? | 10:22 | 1:04 |
| 9 | When the desk is full | 11:27 | 1:23 |
| 10 | Why not a giant desk? | 12:50 | 2:16 |
| 11 | A clean desk | 15:06 | 1:23 |
| 12 | The notebook | 16:30 | 1:30 |
| 13 | The library | 18:00 | 2:03 |
| 14 | Is it on the desk? | 20:03 | 1:22 |

To preview it, run `npm run dev` from the repository root and open `/series/context-window/`.
The player, captions, section rail and **Download MP4** panel work as in Deep Dives 03 and 04.

## How it is built

The whole film happens in one real 3-D room (three.js) with a flat text layer (SVG) on top.

- `src/world.js`: the room and its shared props. The desk is the context window, the figure of light is the model, the hands are
  the app, the bookshelves are training, and the amber note is Mia's allergy. Also paper, tiles, threads, swarms and the camera.
- `src/kit5.js`: chat windows, counters, bars and labels for the flat layer.
- `src/sN.js`: one file per section. Each returns `update(t)`, a pure function of the section time, cued to spoken words
  (`cue.at(phrase)`), so seeking, preview and frame-by-frame export give the same picture.
- `src/main.js`: player. A frame is `world.begin()` → the section's `update` → `world.finish()` → render. A section that pins labels to
  the room (`W.px`) is updated twice, so that labels use the current camera.

Numbers that follow a rule: the staircase in section 6 (turn *n* has 2*n* − 1 sheets; 50 rounds add up to 247,500 tokens), desk areas in
section 8 (about 1 : 64 : 488), handshakes in section 10 (*n*(*n* − 1)/2), and the arrow angles in section 13 (0.9 and 0.1).

## Rebuild

```bash
pip install pocketsphinx numpy scipy pedalboard
python3 scripts/build-context-window-audio.py          # Manus WAV → film.mp3 + src/timing-data.js (voice speed untouched)
node scripts/export-context-window-sfx-marks.cjs       # effect moments (needs `npx vite --host 127.0.0.1 --port 5173`)
python3 scripts/build-context-window-music.py          # voice + music + effects → film-mix.mp3
node scripts/render-context-window-mp4.cjs             # → out/context-window-1080p.mp4
```

The take is aligned one section at a time, in parallel, because one 20-minute alignment pass takes too long. Pauses shorter than the picture
needs are lengthened and unmarked dead air over about 1.5 s is trimmed: 20:42 becomes 21:26, about 137 words per minute.

The amber note has its own sound: three rising bells when it reaches the desk and a falling low note when it is lost.
The memory game in section 10 is left almost without music.
