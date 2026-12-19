# Short — Build an AI that plays Snake (script + 3D storyboard)

Vertical 1080×1920, target **about 2:20–2:30** (Shorts allow up to 3 min). Links back to [Deep Dive 02 — How Neural Networks Work](../neural-networks/).
Status: **built.** Narration by Manus (`public/series/nn-short-snake/audio/narration-manus.wav`), aligned word by word;
the finished short runs **2:25.7**. Preview: `npm run dev` → `/series/nn-short-snake/`. Build notes: [README.md](./README.md).

Note: the built film uses a vertical measuring pole instead of a flat ruler (it fits the portrait frame), and word captions are burned in, as in the reference.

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
- Every "Congratulations" line gets the same milestone treatment (hero shot, confetti, chime) so the viewer feels each level-up.
- Safe area: key objects between y ≈ 250 and y ≈ 1400; captions at y ≈ 1450; nothing important below y ≈ 1600.
- Something moves on every line; no still frame longer than ~1.5 s.

## Script + storyboard

**Mystery rule:** the film never says up front what is being built. Each stage ends on a reference-style
"Congratulations, you've just built…" milestone that names what the viewer has made:
1. one weight (0:31), 2. a **neural network** (1:04), 3. a network that **evolves by itself** = neuroevolution (1:41),
4. the payoff: an **AI that plays Snake perfectly** (2:15). The task (Snake) stays hidden under a cloth until ~1:45 (all times shift slightly with the extra lines; the final timing follows the audio).

Times are estimates at ~165 words per minute; the final timing follows the Manus audio.

| # | ≈Time | Narration | 3D picture and camera |
|---|-------|-----------|-----------------------|
| 1 | 0:00 | Put a number into a machine. | Cold open, no title. A metal box drops from the sky onto the sunny plaza with a thud and dust; a funnel screws on; a heavy **2** block falls in. |
| | 0:02 | The machine multiplies it by a random number, and out comes an answer. | Cutaway: the front panel slides away. An amber dial spins like a slot reel and clunks onto **×0.4**. A **0.8** block rolls out of the chute. |
| 2 | 0:07 | But the answer is wrong. The right answer is six. | A ruler (0 to 8) drops onto the floor; the 0.8 block slides to its mark; a green flag rises at **6**; a red ring flashes on the gap. |
| | 0:11 | So you nudge the random number up, just a little. | Close-up on the dial; a red arrow points up; the dial turns to **×0.7**. |
| | 0:14 | Try again. A bit closer. | The 2 drops in again; **1.4** comes out and slides along the ruler; the gap shrinks. |
| 3 | 0:16 | But how big should each nudge be? | The camera pulls back to the ruler; the gap glows red. |
| | 0:18 | Nudge too hard, and you fly right past the answer. | A big shove: the output block shoots past the flag to **8.4** and wobbles (red flash). |
| | 0:21 | So you nudge in proportion to how wrong you are: a big miss, a big nudge. A near miss, a tiny one. | Split view: a long red gap → the dial turns a lot; a short gap → the dial barely moves. The gap length visibly drives the size of the turn. |
| 4 | 0:28 | Now do that a thousand times… | Time-lapse: the camera orbits, blocks stream through the machine, a try counter flies 1 → 1000, the dial settles, the output creeps to the flag. |
| | 0:31 | and congratulations: you've found the right number for one single question. | The dial locks on **×3.0** with a green glow; **6.0** lands on the flag. Confetti. |
| 5 | 0:36 | But real questions have more than one clue. | Three new number blocks drop around the machine with nowhere to go (red question ring). |
| | 0:39 | So you give the machine more inputs, each with its own random number, and add up the results. | Three more funnels screw onto the top, each with its own little amber dial; the four products slide into a summing tray and merge into one block. |
| 6 | 0:45 | But a machine that only multiplies and adds is too simple. It can only draw straight lines. | A floor panel shows dots of two colours; the machine's answer is drawn as a straight laser line that cannot separate them (red flash). |
| | 0:51 | So you add a switch at the end. It only fires when the total is big enough. | A lever switch snaps onto the chute: a small total → the lever stays down; a big total → it flips and a light turns on. The laser line bends into a curve that separates the dots. |
| 7 | 0:56 | Now copy that machine. Stack the copies into layers, and wire every layer to the next. | The machine shrinks into a glossy teal sphere. Copies drop in row by row (4 → 6 → 6 → 3); teal tubes snap between every pair of layers. The camera rises. |
| | 1:02 | Hundreds of random numbers, all working together. | Light pulses race through the tubes; every tube's small amber dial flickers. Slow orbit. |
| | 1:04 | Congratulations. You've just built a neural network. | **Milestone 2.** The camera swings round to a hero view of the glowing network; confetti; a short chime. |
| 8 | 1:05 | But there's another problem. Nudging only works when you know the right answer. | The green flag sinks into the floor under a red ring. |
| | 1:10 | What if all you get is a score? | A big 3D score counter rolls up beside the network: no target, just a number. |
| | 1:12 | So you build lots of these, each with its own random numbers, and let them all try the same task at once. | The network multiplies into 16 copies in a 4×4 grid on the plaza, each with different tube thicknesses. Each has a small screen in front **covered with a cloth** (the task stays hidden) and a score bar rising at its own speed. |
| 9 | 1:19 | Most of them are terrible. | Most bars barely move; a few networks sputter (red puffs). |
| | 1:21 | Keep the best one. | The others sink into the floor; the winner rises onto a pedestal under a red ring callout. |
| | 1:23 | Copy it, change a few of its numbers at random, and run them all again. | The winner splits into 16 copies; on each copy two or three tubes glow red and change thickness (mutations). The bars refill, higher on average. |
| 10 | 1:28 | But maybe the best one was just lucky. | Zoom on the winner's bar: a lucky spike, then a dice tumbles past. |
| | 1:31 | So each one plays a few rounds, and you keep the best average. | Each bar splits into three short bars that merge into one average bar; the ranking reshuffles. |
| | 1:35 | Generation after generation, the score climbs. | A 3D chart rises out of the floor behind the grid: the best score climbs while a **GEN 1 → 30** counter spins. |
| | 1:38 | Congratulations. You've just built a network that evolves by itself. This is called neuroevolution. | **Milestone 3.** The chart's line reaches the top; the grid of networks pulses in sync like a living population; confetti. |
| 11 | 1:39 | So what was the task? Snake. | The cloth flies off one screen; the camera pushes into it and lands over the 3D snake board on the plaza. |
| | 1:42 | In the first generation, the snakes crash almost instantly. | A 3×3 set of small **GEN 1** boards: each snake turns once or twice and hits a wall (red flash, the capsules scatter). |
| | 1:46 | By generation ten, they survive, but they just go around in circles. | **GEN 10** boards: the snakes loop in safe circles while the crystal sits untouched. |
| | 1:50 | By generation thirty, they chase the food like they mean it. | One big **GEN 30** board: the snake curves straight to each amber crystal, eats it with a pop and grows; the score rolls up. |
| 12 | 1:54 | The numbers going in? Where the food is, and where the walls are. | The network floats above the board; glowing lines run from the crystal and the walls into its input spheres. |
| | 1:58 | The numbers coming out? Turn left, go straight, or turn right. | Three output spheres labelled **←  ↑  →**; the brightest one steers the snake's head on every turn. |
| 13 | 2:06 | Now your network plays Snake, a little better every generation. | A fast montage of one board: the snake gets longer generation by generation (GEN counter runs up), the board filling. |
| | 2:10 | And when it finally scores perfectly… | The snake fills the entire board; every tile turns teal; the score counter hits its maximum and turns gold. |
| | 2:13 | congratulations. You've just built an AI that plays Snake perfectly. | **Payoff (milestone 4).** The camera pulls back to show everything built so far: the network wired to the full board on the plaza. Big confetti. |
| 14 | 2:18 | Want the full story? Watch the complete video on neural networks. | End card (holds ~4 s): a framed thumbnail of the full Deep Dive 02 video standing on the plaza, with a play button and a red arrow pointing at it. |

The switch from nudging (beats 1–4, like gradient descent) to evolution (beats 8–10) is the reference's own
"another problem → so you…" move at 1:05.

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
