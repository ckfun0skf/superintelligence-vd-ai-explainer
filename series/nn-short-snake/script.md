# Short — Build an AI that plays Snake (plan: script + 3D storyboard)

Vertical 1080×1920, target **65–75 s**. Links back to [Deep Dive 02 — How Neural Networks Work](../neural-networks/).
Status: **plan for review.** Narration audio will be generated in Manus from `narration-for-manus.md`;
the scenes will then be timed to that audio by forced alignment (same method as the other series).

## Look

- **Real 3D, not flat diagrams.** A Three.js scene (the repo already uses Three.js for the background depth
  field) with a moving camera: dolly-ins, orbits and pull-backs carry the story from one idea to the next,
  so there are no hard cuts.
- **Palette and type from Deep Dive 02:** night-blue space `#07101a`, teal `#5eead4` (the network), amber
  `#fbbf24` (weights / dials / the answer), green `#4ade80` (correct / success), red `#f87171` (wrong / crash),
  Inter for labels, JetBrains Mono for numbers.
- **Materials:** soft glossy objects with emissive edges and bloom glow, a faint floor grid that fades into fog,
  floating dust particles for depth. Objects cast soft shadows on the floor so the 3D reads at phone size.
- **On-screen text:** only plain labels (numbers, "×0.4", "GEN 12", score). No text pills that repeat the narration.
  Big type: numbers ≥ 110 px, labels ≥ 40 px.
- **Safe area:** key content between y ≈ 230 and y ≈ 1600, x ≈ 60–1020 (clear of Shorts/Reels UI).
- **Motion rule:** something moves on every line. No still frame longer than ~1.5 s.
- **Snake game:** an original look. A 3D tabletop board of glass tiles, the snake made of glossy teal capsules
  with two small eyes, and the food a spinning amber crystal. It is not a copy of any existing game's art.

## Script + storyboard

Times are estimates at ~165 words per minute; the final timing follows the Manus audio.

| # | ≈Time | Narration | 3D picture and camera |
|---|-------|-----------|-----------------------|
| 1 | 0:00 | Let's build an AI, starting from the smallest possible piece. | **Hook.** Open on a huge glowing 3D neural network rotating in space (a preview of the ending). The camera dives through it toward one single node; everything else blurs away. |
| | 0:04 | Put a number into a machine. | The node unfolds into a chunky 3D **machine**: a rounded box with a funnel on top, an amber dial on its face and a chute below. A glowing **2** cube drops into the funnel (camera tilts down to follow). |
| | 0:06 | The machine multiplies it by a random number, and out comes an answer. | The dial spins like a slot reel and clunks onto **×0.4**. The machine shakes; a **0.8** cube pops out of the chute and bounces on the floor. |
| 2 | 0:10 | Now compare that answer with the right one. | Camera pulls back to show a 3D **ruler** lying on the floor (0 to 8). The 0.8 cube slides onto its spot; a green **flag** rises at **6**. A red bar stretches between them (the error). |
| | 0:13 | Too small? Nudge the random number up, just a little. | Close-up on the dial: a hand-like pointer nudges it from ×0.4 to **×0.7**; amber sparks. |
| | 0:16 | Try again, and the answer lands a bit closer. | The 2 drops in again; **1.4** comes out and slides along the ruler; the red bar shrinks. |
| 3 | 0:19 | Do that a thousand times. | **Time-lapse.** The camera orbits fast; cubes stream through the machine, the dial jitters and settles, the output cube creeps toward the flag, and a try counter flies 1 → 1000. |
| | 0:21 | Congratulations! You've found the weight for one single question. | The dial locks on **×3.0** with a ring of green light; **6.0** lands exactly on the flag. Confetti; a quick zoom-punch. |
| 4 | 0:25 | Now give the machine more inputs, each with its own random number. | The machine shrinks into one glowing sphere (a neuron). Three more input spheres pop up in front of it, each joined by a tube with its own small amber dial. |
| | 0:28 | Stack them into layers, and wire every layer to the next. | Camera pulls back and rises: new **layers** of spheres slide in (4 → 6 → 6 → 3), and glowing tubes shoot out from every sphere to every sphere in the next layer. |
| | 0:32 | That's a neural network. | Light pulses race through the tubes from input to output; the whole network breathes. Slow orbit. |
| 5 | 0:34 | But nudging needs the right answer. What if all you get is a score? | The green flag dissolves into particles. In its place a 3D **score counter** (an odometer) rolls up. The network looks at it: no target, just a number. |
| | 0:39 | Then make lots of networks, each with its own random numbers, and let them all try the same task at once. | **Clone.** The network splits into 16 copies spread across a 4×4 grid on the floor; each copy's tubes have different thicknesses. In front of each sits a small screen still under a frosted cover, and a score bar grows beside it at its own speed. |
| 6 | 0:45 | Keep the best one. | The others sink into the floor; the winner lifts up under a gold spotlight with a gold ring. |
| | 0:47 | Copy it, change a few of its numbers at random, and run them all again. | The winner splits into 16 copies again (a stamp / copy flash). On each copy two or three tubes flash amber and change thickness (mutations). The bars refill, higher on average. |
| | 0:51 | Generation after generation, the score climbs. | A 3D line chart rises out of the floor behind the grid: the best score climbs while a **GEN 1 → 30** counter spins. The grid flickers through generations. |
| 7 | 0:54 | And the task? Snake. | **Reveal.** The frost wipes off one screen; the camera flies into it and lands over the 3D snake board. |
| | 0:56 | The first snakes crash almost instantly. | A wall of 3×3 small boards, **GEN 1**: each snake turns once or twice and smacks into a wall (red flash, the capsules scatter). |
| | 0:58 | Later ones chase the food like they mean it. | One big **GEN 30** board, close 3D view: the snake curves straight to each amber crystal, eats it (pop + sparkle) and grows; its score rolls up. |
| 8 | 1:01 | Congratulations, you've just built an AI that plays Snake. | Camera pulls up: the trained network floats above the board, wired to the snake's head; pulses fire through it on every turn. Confetti. |
| | 1:06 | Want the full story? Watch the complete video on neural networks. | **End card** (holds ~4 s): a tilted 3D frame showing the Deep Dive 02 thumbnail with a play button; a pointer bounces toward it. |

The switch from nudging (beats 1–3, like gradient descent) to evolution (beats 5–6) is explained by the
single bridging line at 0:34.

## Sound (built after the Manus audio arrives)

A soft synth music bed ducked under the voice (same design as Deep Dive 04), plus effects locked to the
animation: a ratchet for the dial spin, a pop on each cube landing, a whoosh on camera moves, a chime when the
weight locks, a stamp on cloning, chomps on food, thuds on crashes, and a click on the end card.

## Build plan

1. New Three.js scene engine for this short (`series/nn-short-snake/src/`), deterministic in time
   (frame = f(t)), so seeking and the Playwright → MP4 render give identical frames.
2. Manus narration → forced alignment → `timing-data.js`; every visual beat is keyed to its spoken words.
3. Music + effects mix, preview page (vertical player like the other series), Vite build + series index entry.
4. Screenshot QA at many timestamps (overlaps, margins, safe area), render the 1080×1920 MP4.
