# Short — Build a machine that thinks like a human (script + 3D storyboard)

Vertical 1080×1920, about **2:05**. Leads to [Deep Dive 03 — Inside a Language Model](../llm-deep-dive/).
Status: **built** (2:15). Build notes: [README.md](./README.md). The built film plays the close-up demos in a dark set "inside the machine",
and the day moves from morning to night as the tower grows.

## Idea

Same formula as [Build an AI that plays Snake](../nn-short-snake/): one machine on the sunny plaza, built part by part.
Every part answers a problem: *"But…" → "So you…" → "Congratulations. You've just built a…"*.

- **Hook:** the first line promises a machine that thinks like a human. The words "language model" and "AI" are held back.
- **Six level-ups:** tokenizer → embedding table → transformer → language model → *large* language model → AI assistant.
- **Depth:** a viewer who scrolls in cold should get the rough idea and become curious. One problem and one fix per level; the
  details stay in the full video.
- **Ending:** returns to the hook with an open question, "does it really think like a human?", which invites comments.

## Look

- Reuses the Snake short's world (`world.js`, `netset.js`): sky, paved plaza, metal and glossy materials, parts that drop
  in, red callouts, burned-in word captions at y = 1500, moving camera.
- **One tower that grows upward**, so it fills the portrait frame. Each milestone adds a storey, bottom to top:
  tokenizer (slicer) → embedding table (cabinet) → transformer (glass floors) → final layer (wall of lamps).
  Each milestone gets the same hero shot, confetti and chime.
- **Colour code:** a token keeps its own colour through the whole film; amber = numbers and dials; teal = network parts;
  green = correct; red = wrong or "look here".
- **One running sentence:** "The cat sat on the" → *mat*, the example used in Deep Dive 03.
- On-screen text is limited to tokens, numbers and plain labels. All IDs and percentages are illustrative.

## Script + storyboard

Times are estimates; the final timing follows the audio.

| # | ≈Time | Narration | 3D picture and camera |
|---|-------|-----------|-----------------------|
| 1 | 0:00 | You want to build a machine that can think like a human. | Starts on a full frame: a big glass head stands on the plaza, empty inside. An empty metal chassis drops beside it with a thud. |
| | 0:04 | So first, it has to learn our language. | Word blocks pour out of the glass head toward the chassis. |
| 2 | 0:08 | But there's a problem. Machines don't understand words. They only understand numbers. | The word blocks bounce off the intake slot (red flash). A number block slides straight in (green light). |
| | 0:12 | So you chop text into small pieces, called tokens, and give each one a number. | A slicer drops on. "The cat sat on the" runs through on a belt; blades cut it into coloured blocks and a stamp prints an ID on each one. |
| | 0:17 | Congratulations. You've just built a tokenizer. | **Level 1.** Hero shot of the slicer storey; confetti. |
| 3 | 0:20 | But that number is only a label. It says nothing about what the word means. | Close-up on a stamped ID; a red ring; the block is turned over and its back is blank. |
| | 0:25 | So you give every token a whole list of numbers, thousands of them, to capture its meaning. | A tall cabinet lands on the tower, one drawer per token. The ID opens its drawer and a long strip of amber dials unrolls into the distance. |
| | 0:31 | Congratulations. You've just built an embedding table. | **Level 2.** In a small 3D cloud, cat and kitten drift close together while "bank" stays far away. |
| 4 | 0:34 | But meaning also depends on the words around it. A river bank is not a savings bank. | A sunny green meadow with a winding river; the word "bank" floats over it and "river" joins it. Then a savings bank drops from the sky and lands right on top of the river bank: water splashes, "river" is knocked away and "savings" takes its place. |
| | 0:39 | So you let the tokens look at each other, and work out which ones matter. | Glass floor: tokens stand in a row and send beams to the tokens before them; "bank" pulls a thick beam from "river" and changes colour. |
| | 0:45 | Do that again and again, layer after layer. | The camera rises as more glass floors stack up, each with its own pattern of beams. |
| | 0:48 | Congratulations. You've just built a transformer. | **Level 3.** Orbit round the glowing glass storeys. |
| 5 | 0:50 | But it still can't say anything. | The tower hums, but the speaker on top stays silent (dust falls out). |
| | 0:53 | So you add one last layer, that gives every possible next token a chance. | A wall of thousands of small lamps lands on top, one per token. The whole sentence enters at the bottom at once, light climbs the tower, and bars of different heights rise from the lamps. |
| | 0:57 | Pick one, add it to the end, and go again. | One bar is picked; its block drops to the end of the sentence; the loop repeats faster and faster. |
| | 1:01 | Congratulations. You've just built a language model. | **Level 4.** Full tower in frame for the first time. |
| 6 | 1:04 | But all it speaks is nonsense, because its numbers are still random. | The speaker spits out jumbled blocks ("mat blue of seven the"). X-ray view: every dial points in a random direction. |
| | 1:08 | So you show it real text, hide the next word, and make it guess. | A sentence slides in with its last block under a cup. The tower guesses "banana"; the cup lifts: "mat" (red flash). |
| | 1:13 | Wrong? Nudge the numbers, just a little. | A red wave runs down the tower and every dial turns slightly: the same nudge as in the Snake short. |
| | 1:16 | Now do that with billions of numbers, across trillions of words… | Time-lapse: a river of text pours through the tower, day and night sweep past, a counter climbs into the trillions. |
| | 1:20 | and the nonsense slowly turns into language. | The output goes from jumbled, to half right, to "The cat sat on the mat." |
| | 1:22 | Congratulations. You've just built a large language model. | **Level 5.** The camera pulls far back: the tower is now enormous next to the glass head. |
| 7 | 1:25 | But ask it a question, and you might not get an answer. | "What is the capital of France" goes in. The viewer waits; the speaker hesitates. |
| | 1:30 | It only predicts what comes next. So it might just carry on your question, or even add more questions. | New blocks attach to the end of the question: "…and what is it famous for?", then "What is the capital of Spain?", and more keep coming. No answer (red ring). |
| | 1:36 | So you add special tokens to mark who is speaking, you or the machine, and train it on example conversations. | Blue "user" and teal "assistant" brackets clip round the messages. Conversations stream through; the output changes to "Paris." (green light). |
| | 1:43 | And every time you send a message, it reads the whole chat again, from the very top. | The chat is a growing train of blocks. On each new message the whole train loops back to the intake, longer every time. |
| | 1:49 | Congratulations. You've just built an AI assistant. | **Level 6, the payoff.** Chat bubbles float round the tower; the biggest confetti. |
| 8 | 1:52 | And underneath it all, it's still just predicting what comes next. | Quick dive down through every storey. One lamp lights up. |
| | 1:56 | So… does it really think like a human? | The tower and the glass head face each other, both glowing. Hold on the question. |
| | 1:59 | Tell me what you think. And if you want to look inside, watch the full video. | End card: the Deep Dive 03 thumbnail on an easel. A red arrow points to the bottom left, where Shorts shows the clickable related-video link; holds about 4 s. |

## Accuracy notes (changes from the first outline)

- **Tokens do not enter the transformer separately.** They go in together, and each one looks back at the ones before it.
  That is what attention is. In training, all positions make their guess in parallel.
- **The output is one set of chances for the next token** (over the whole vocabulary), not a probability for each input token.
- **Embedding size:** "thousands" fits typical large models (gpt-oss-20b uses 2,880, as in Deep Dive 03). Tens of thousands would be unusual.
- **An embedding is one fixed list per token.** The meaning in context ("river bank") comes from the transformer. That is why
  the bank example sits in beat 4, not beat 3. Similar words end up close together only after training.
- **Scale:** "trillions of words" of training text (some documented models used around 15 trillion tokens) and "billions of numbers" being tuned.
- **Special tokens alone do not make an assistant.** It also has to be trained on example conversations.
- **"AI model" became "AI assistant"**, because the language model is already an AI model by that point.
- Left out to keep it simple: token order (position information), Query/Key/Value, and human-feedback training. The full video goes deeper.

## Build plan

1. Manus narration → forced alignment → word timings (same scripts as the Snake short).
2. Reuse the Snake short's world, camera, captions, sound effects and renderer; new scenes for the tower.
3. Music and effects mix, preview page, series links, screenshot QA, 1080×1920 MP4.
