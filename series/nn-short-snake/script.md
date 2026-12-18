# Short — Build an AI that plays Snake (plan: script + 3D storyboard)

Vertical 1080×1920, target **70–80 s**. Links back to [Deep Dive 02 — How Neural Networks Work](../neural-networks/).
Status: **plan for review (v2, after the user's reference video).** The narration audio will be generated in
Manus from `narration-for-manus.md`; the scenes will then be timed to that audio by forced alignment.

## Reference style (from the user's example: a 3D "how a 4-stroke engine works" Short)

What we copy is the *way it explains*, not its content or assets:

- **"You invent it, one part at a time."** One object is built up piece by piece on screen. Each new part answers
  a problem: *"But there's a problem…" → "So you…" → "You have invented…"*.
- **A bright, real-looking 3D world:** blue sky with soft clouds, a light grey paved plaza floor that fades into
  the distance, realistic metal and plastic materials, soft shadows. Parts **drop in from above** and click into place.
- **The camera stays close on the one object**, with slow orbits and push-ins, and pulls back only when the object grows.
- **Red highlights** point at the part being talked about (a red arrow, a red ring callout, a part glowing red).
- **Burned-in captions** at about y ≈ 1450: 1–4 words at a time, bold uppercase, yellow-orange with a dark outline,
  timed word by word to the voice.

## Look for this short

- Three.js scene with real 3D materials (MeshStandardMaterial, a generated environment map for reflections),
  a procedural sky with clouds, a paved floor texture, and soft shadows.
- The parts carry the Deep Dive 02 colours so the short ties back to the long video: **teal** network spheres
  and tubes, **amber** dials and weights, **green** for correct, **red** for wrong or for "look here".
- Numbers are chunky 3D blocks (JetBrains Mono shapes) that drop, bounce and slide.
- **Snake game (original look):** a 3D tabletop board of light glass tiles on the plaza, the snake made of glossy
  teal capsules with two small eyes, and the food a spinning amber crystal. Not a copy of any existing game's art.
- Safe area: key objects between y ≈ 250 and y ≈ 1400; captions at y ≈ 1450; nothing important below y ≈ 1600.
- Something moves on every line; no still frame longer than ~1.5 s.

## Script + storyboard

Times are estimates at ~165 words per minute; the final timing follows the Manus audio.

| # | ≈Time | Narration | 3D picture and camera |
|---|-------|-----------|-----------------------|
| 1 | 0:00 | Let's build an AI from scratch. | Empty sunny plaza. A metal box drops from the sky and lands with a thud and a puff of dust. |
| | 0:02 | Take a machine. Put a number into it. | A funnel screws onto the top and a chute onto the bottom. A heavy **2** block falls into the funnel. |
| | 0:05 | The machine multiplies it by a random number, and out comes an answer. | Cutaway: the front panel slides away. An amber dial inside spins like a slot reel and clunks onto **×0.4**. A **0.8** block rolls out of the chute. |
| 2 | 0:10 | But the answer is wrong. The right answer is six. | A long ruler (0 to 8) drops onto the floor. The 0.8 block slides to its mark; a green flag rises at **6**. A red ring flashes around the gap. |
| | 0:14 | So you nudge the random number up, just a little. | Close-up on the dial; a red arrow points up and the dial turns to **×0.7**. |
| | 0:17 | Try again. A bit closer. | The 2 drops in again; **1.4** comes out and slides along the ruler; the gap shrinks. |
| 3 | 0:19 | Do that a thousand times… | Time-lapse: the camera orbits, blocks stream through the machine, the dial jitters and settles, a try counter flies 1 → 1000, and the output block creeps to the flag. |
| | 0:22 | and congratulations: you've found the weight for one single question. | The dial locks on **×3.0** with a green glow; **6.0** lands on the flag. Confetti. |
| 4 | 0:26 | But one number can only answer one question. | The camera pulls back: the machine looks small and alone on the plaza. |
| | 0:29 | So you give the machine more inputs, each with its own random number. | The machine morphs into a teal sphere (a neuron). Three more input spheres drop in, and teal tubes connect them, each tube with its own small amber dial. |
| | 0:33 | Then you stack them into layers, and wire every layer to the next. | Layers of spheres drop in one row at a time (4 → 6 → 6 → 3), and tubes snap between every pair of layers. The camera rises. |
| | 0:37 | You have invented a neural network. | Light pulses race through the tubes; slow orbit around the finished network. |
| 5 | 0:39 | But there's another problem. Nudging only works when you know the right answer. What if all you get is a score? | The green flag sinks into the floor (red ring on it). A big 3D score counter rolls up next to the network: no target, only a number. |
| | 0:46 | So you make lots of networks, each with its own random numbers, and let them all try the same task at once. | The network multiplies into 16 copies in a 4×4 grid on the plaza, every copy with different tube thicknesses. Each has a small screen in front, covered with a cloth, and a score bar rising at its own speed. |
| 6 | 0:53 | Keep the best one. | The others sink into the floor; the winner rises onto a pedestal under a red ring callout. |
| | 0:55 | Copy it, change a few of its numbers at random, and run them all again. | The winner splits into 16 copies again. On each copy two or three tubes glow red and change thickness (mutations). The bars refill, higher on average. |
| | 0:59 | Generation after generation, the score climbs. | A 3D chart rises out of the floor behind the grid: the best score climbs while a **GEN 1 → 30** counter spins. |
| 7 | 1:02 | And the task? Snake. | The cloth flies off one screen; the camera pushes into it and lands over the 3D snake board on the plaza. |
| | 1:04 | The first snakes crash almost instantly. | A 3×3 set of small **GEN 1** boards: each snake turns once or twice and hits a wall (red flash, the capsules scatter). |
| | 1:07 | Later ones chase the food like they mean it. | One big **GEN 30** board, close view: the snake curves straight to each amber crystal, eats it with a pop and grows; its score rolls up. |
| 8 | 1:10 | Congratulations, you've just built an AI that plays Snake. | The camera pulls up: the trained network floats above the board, its tubes wired to the snake's head, pulses firing on every turn. Confetti. |
| | 1:14 | Want the full story? Watch the complete video on neural networks. | End card (holds ~4 s): a framed thumbnail of the full Deep Dive 02 video standing on the plaza, with a play button and a red arrow pointing at it. |

The switch from nudging (beats 1–3, like gradient descent) to evolution (beats 5–6) is the reference's own
"another problem → so you…" move at 0:39.

## Sound (built after the Manus audio arrives)

A light, bright music bed ducked under the voice, plus effects locked to the animation: a thud and dust on every
landing, a ratchet for the dial spin, clicks when parts snap on, a whoosh on camera moves, a chime when the weight
locks, a stamp on cloning, chomps on food, crashes, and a click on the end card.

## Build plan

1. Three.js scene engine for this short (`series/nn-short-snake/src/`), deterministic in time (frame = f(t)),
   so seeking and the Playwright → MP4 render give identical frames. Captions drawn as an overlay.
2. Manus narration → forced alignment → `timing-data.js`; every visual beat and caption word keyed to the voice.
3. Music + effects mix, vertical preview page, Vite build + series index entry.
4. Screenshot QA at many timestamps (overlaps, margins, safe area), render the 1080×1920 MP4.
