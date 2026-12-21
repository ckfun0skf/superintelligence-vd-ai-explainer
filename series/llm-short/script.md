# Short — Build a machine that thinks like a human (script + 3D storyboard)

Vertical 1080×1920, about **2:25** (Shorts limit: 3 min). Leads to [Deep Dive 03 — Inside a Language Model](../llm-deep-dive/).
Status: **plan for review.** Next step: narration from Manus, using [`narration-for-manus.md`](./narration-for-manus.md).

## Idea

Same formula as [Build an AI that plays Snake](../nn-short-snake/): one machine on the sunny plaza, built part by part.
Every part answers a problem: *"But…" → "So you…" → "Congratulations. You've just built a…"*.

- **Hook:** the first line promises a machine that thinks like a human. The words "language model" and "AI" are held back.
- **Six level-ups:** tokenizer → embedding table → transformer → language model → *large* language model → AI assistant.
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
| 1 | 0:00 | You want to build a machine that can think like a human. | Starts on a full frame, not an empty plaza: a big glass head stands on the plaza, empty inside. An empty metal chassis drops beside it with a thud. |
| | 0:04 | So first, it has to learn our language, and the logic hidden inside it. | Word blocks pour out of the glass head toward the chassis; thin glowing threads link some of the words. |
| 2 | 0:09 | But there's a problem. Machines don't understand words. They only understand numbers. | The word blocks bounce off the intake slot (red flash). A number block slides straight in (green light). |
| | 0:14 | So you chop every sentence into small pieces, called tokens, and give each piece its own number. | A slicer drops on. "The cat sat on the" runs through on a belt; blades cut it into coloured blocks and a stamp prints an ID on each one. A longer word splits into two pieces. |
| | 0:20 | Congratulations. You've just built a tokenizer. | **Level 1.** Hero shot of the slicer storey; confetti. |
| 3 | 0:22 | But one number is only a label. It says nothing about what the word means. | Close-up on a stamped ID; a red ring; the block is turned over and its back is blank. |
| | 0:27 | To your machine, "cat" and "kitten" are just two unrelated numbers. | The cat and kitten blocks sit far apart on a long number line. |
| | 0:31 | So you give every token a whole list of numbers. Thousands of them. Enough room to describe its meaning. | A tall cabinet lands on the tower, one drawer per token. The ID opens its drawer and a long strip of amber dials unrolls, running off into the distance. |
| | 0:38 | Congratulations. You've just built an embedding table. | **Level 2.** The cabinet lights up drawer by drawer. In a small 3D cloud, cat and kitten drift together while "bank" stays far away. |
| 4 | 0:41 | But language isn't a pile of separate words. Meaning lives between them. | Token blocks lie in a heap; then they line up and threads of light appear between them. |
| | 0:45 | A river bank is not a savings bank. | Two identical "bank" blocks side by side. A river flows behind one, a vault stands behind the other. |
| | 0:48 | So you let every token look back at the others, and pull in the ones that matter. | Glass floor: tokens stand in a row. Each sends beams only to tokens **on its left**; "bank" pulls a thick beam from "river" and its colour changes. |
| | 0:54 | Do that again and again, layer after layer, and patterns start to appear. | The camera rises as more glass floors stack up; the beams form clearer patterns on each floor. |
| | 0:58 | Congratulations. You've just built a transformer. | **Level 3.** Orbit round the glowing glass storeys. |
| 5 | 1:01 | But it still can't say anything. | The tower hums, but the speaker on top stays silent (dust falls out). |
| | 1:03 | So you add one final layer, with one output for every token in the vocabulary. | A curved wall with thousands of small lamps lands on top; each lamp is a token. Camera sweeps along it to show the scale. |
| | 1:08 | Now a sentence goes in, and out comes a chance for every possible next token. | "The cat sat on the" enters at the bottom **together, all five tokens at once**. Light climbs the tower; bars of different heights rise from the lamps, with labels on the top few. |
| | 1:14 | Pick one, add it to the end, and run it again. | One bar is picked; its block drops to the end of the sentence at the bottom; the loop repeats faster and faster. |
| | 1:18 | Congratulations. You've just built a language model. | **Level 4.** Full tower in frame for the first time. |
| 6 | 1:21 | But all it speaks is nonsense, because every number inside it started out random. | The speaker spits out jumbled blocks ("mat blue of seven the"). X-ray view: every dial in the tower points in a random direction. |
| | 1:25 | So you show it real text, hide the next word, and make it guess. | A sentence slides in with its last block under a cup. The tower guesses "banana"; the cup lifts: "mat" (red flash). |
| | 1:30 | Wrong? Nudge the numbers, just a little, toward the right answer. | A red wave runs **down** the tower and every dial turns slightly: the same nudge as in the Snake short. The "mat" bar grows a little. |
| | 1:34 | Now do that with billions of numbers, across trillions of tokens… | Time-lapse: a river of text pours through the tower, day and night sweep past, and the counter climbs into the trillions. |
| | 1:38 | and the nonsense slowly turns into language. | The output blocks go from jumbled, to half right, to "The cat sat on the mat." |
| | 1:41 | Congratulations. You've just built a large language model. | **Level 5.** The camera pulls far back: the tower is now enormous next to the glass head. |
| 7 | 1:44 | But it only continues text. Ask it a question, and it might just write another question. | "What is the capital of France?" goes in; "What is the capital of Spain?" comes out. |
| | 1:50 | So you add special tokens that mark who is speaking: you, or the machine. | Two new block shapes drop into the vocabulary: a blue "user" bracket and a teal "assistant" bracket. They clip round the messages. |
| | 1:54 | Then you train it on example conversations, until it learns to answer. | Bracketed conversations stream through; the output changes to "Paris." (green light). |
| | 1:59 | And it has no memory of your chat. So with every message, the whole conversation goes back in, from the very top. | The chat is a growing train of blocks. On each new message the **whole** train loops back to the intake, longer every time. |
| | 2:06 | Congratulations. You've just built an AI assistant. | **Level 6, the payoff.** Chat bubbles float round the tower; the biggest confetti. |
| 8 | 2:09 | And deep down, it's still doing just one thing: predicting the next token. | Quick dive down through every storey: slicer, cabinet, glass floors, lamps. One lamp lights up. |
| | 2:14 | So… does it really think like a human? | The tower and the glass head face each other, both glowing. Hold on the question. |
| | 2:17 | Watch the full video, then tell me what you think. | End card: the Deep Dive 03 thumbnail on an easel with a play button and a red arrow; holds about 4 s. |

## Accuracy notes (changes from the first outline)

- **Tokens do not enter the transformer separately.** They go in together, and each one looks back at the ones before it.
  That is what attention is. In training, all positions make their guess in parallel.
- **The output is one set of chances for the next token** (over the whole vocabulary), not a probability for each input token.
- **Embedding size:** "thousands" fits typical large models (gpt-oss-20b uses 2,880, as in Deep Dive 03). Tens of thousands would be unusual.
- **An embedding is one fixed list per token.** The meaning in context ("river bank") comes from the transformer. That is why
  the bank example sits in beat 4, not beat 3. Similar words end up close together only after training.
- **Scale:** "trillions of tokens" of training text and "billions of numbers" being tuned.
- **Special tokens alone do not make an assistant.** It also has to be trained on example conversations.
- **"AI model" became "AI assistant"**, because the language model is already an AI model by that point.
- Left out to keep it simple: token order (position information), Query/Key/Value, and human-feedback training. The full video goes deeper.

## Build plan

1. Manus narration → forced alignment → word timings (same scripts as the Snake short).
2. Reuse the Snake short's world, camera, captions, sound effects and renderer; new scenes for the tower.
3. Music and effects mix, preview page, series links, screenshot QA, 1080×1920 MP4.
