# Deep Dive 05 — The Context Window and Memory: production plan

**Status:** produced. Script v7, narration recorded, film built (21:26): see [`series/context-window/`](../../series/context-window/). The section times below are the planning estimate; the final ones are in that README.
**Files:** [narration script](./context-window-narrator-script.md) · [spoken-only text for the voice](./context-window-spoken-only.txt) · [Manus voice brief](./context-window-manus-brief.md)
**Promised by:** the end of Deep Dive 04: *"If the model only reads the text in front of it, how can it use what you said ten messages ago, and why does a new chat often start from scratch?"*

## Working title

Recommended: **Why AI Forgets: The Context Window and Memory Explained | Deep Dive 05**

Alternatives:
- Why Your AI Forgets What You Told It
- How ChatGPT "Remembers" You (it doesn't work the way you think)

## The angle

A small mystery: in one chat, an AI knows that Mia can't eat peanuts; in a new chat with memory switched off, the same AI suggests peanut ice cream. The film goes behind the screen to find out where the allergy went, solves it in section 11, and puts it right in section 12.

One picture explains every idea: **a brilliant expert who forgets everything after each answer, and can only use what is on the desk.**

| In the film | In reality |
|---|---|
| The expert | The model |
| The bookshelves behind | What it learned in training (does not change while you chat) |
| The desk | The context window |
| The helper's hands | The app and the systems around the model |
| Scratch paper | Reasoning ("thinking") before the answer |
| Laying the pages down again | Sending the conversation again every turn |
| Pages falling off, or folded into a card | Cutting or summarizing old messages |
| A clean desk | A new chat |
| The notebook | Memory features |
| The library | Document search (retrieval, RAG) |

**Refrain:** "Is it on the desk?"

## Goals

After watching, a viewer with no technical background should be able to say, in their own words:

1. An AI can only use what is in front of it right now, and there is a limit to how much fits.
2. In a chat, it doesn't remember; the whole conversation is read again each time.
3. A new chat starts empty, and "memory" means that the app keeps notes and puts them back.

## Depth without difficulty

The picture comes first, then the mechanism, then its proper name. Each closer look is short, uses the party, and can be missed without losing the story.

| Section | Closer look | Real mechanism or number |
|---|---|---|
| 4 | How an answer is written | One run of the network per token; 24 layers in one open model; thinking tokens at low and high effort |
| 5 | How "dessert" finds "peanuts" | Embeddings (2,880 numbers), attention percentages, and how one line changes the odds |
| 6 | The cost of rereading | 10,000 tokens of chat, about 250,000 given |
| 7 | The model as a stateless formula | y = w × x: the weights stay fixed, and the app feeds each answer back in as part of the next x; keys, values and the KV cache |
| 10 | Why a giant desk is hard | Pairs grow with the square; one model did worse with the page in the middle than with no page |
| 13 | How a computer sorts by meaning | Embeddings as arrows, the angle between them, cosine similarity |

- Two short formulas on screen (sections 7 and 10), always explained in plain words.
- One new idea per section, always shown with the desk before it is named.
- One viewer activity (a list to remember, section 10), so that people feel the "lost in the middle" effect themselves.

## Running example

Planning a birthday dinner for Mia, who is allergic to peanuts. It is easy to grasp, a lost detail matters, and it gives one object to follow: an amber note, "Mia · no peanuts". The same party supplies the handshakes, the list and the caterer's catalog. The chats are invented and unbranded.

## Sections and timings

About 2,930 spoken words. Expected length: **about 20 to 22 minutes** with pauses and holds (Deep Dive 03: 23:27; Deep Dive 04: 14:59). The table assumes 143 words per minute overall; the final timings come from the recorded audio.

| # | Section | Starts | ~Length | The one idea | Key visual |
|---|---|---|---|---|---|
| 1 | The peanut mystery | 0:00 | 0:53 | Same AI, but the allergy is gone | The amber thread searches an empty chat and goes out; the plate turns red |
| 2 | The expert at the desk | 0:53 | 1:05 | The model can only use what is on the desk | One lamp in a dark room; bookshelves rise out of sight |
| 3 | What's on the desk? | 1:58 | 0:43 | Hidden page, chat, files and question share it | Sheets land in rhythm, seen from above; pull back to a tiny island of light |
| 4 | One small piece at a time | 2:41 | 2:07 | An answer is written one token at a time; "thinking" is scratch paper | A river of tiles rushes up through the glass figure; the scratch paper becomes a tower |
| 5 | How one word finds another | 4:48 | 2:08 | Attention finds the words that matter; one line changes the odds | Glowing cables of different thickness; the note is lifted away and the "peanut" bar shoots up |
| 6 | The trick behind the memory | 6:55 | 1:15 | It isn't remembering, it's rereading | Every turn leaves a taller stack: a giant paper staircase |
| 7 | The formula with no memory | 8:10 | 2:17 | The model never changes; the app feeds each answer back in | The answer loops around a small machine and drops back in, bigger each time |
| 8 | How big is the desk? | 10:27 | 0:59 | The space is limited, but has grown a lot | The desk grows from three sheets to a runway with eight giant books |
| 9 | When the desk is full | 11:26 | 1:24 | Stop, drop, or summarize | The amber note is pushed to the edge, step by step, and falls |
| 10 | Why not a giant desk? | 12:50 | 1:58 | More text costs more, and details get lost | A web of handshakes fills the room; the list test; a paper mountain |
| 11 | A clean desk | 14:48 | 1:24 | A new chat never saw the old one | Wind sweeps the desk clean; the mystery is solved |
| 12 | The notebook | 16:12 | 1:28 | Memory is notes that are put back | A page glides from the notebook to the desk; the dessert changes |
| 13 | The library | 17:40 | 2:04 | Find the right page first | The catalog bursts into slips that flock into glowing islands |
| 14 | Is it on the desk? | 19:44 | 1:22 | Recap, habits, teaser | One unbroken camera flight through every scene |

## Visual approach

- One physical, cinematic room instead of a set of diagrams, in the series' dark style and palette. Three.js suits the desk, the staircase and the islands; the chat windows can reuse the generic one from Deep Dive 04 (`kit4.js`).
- Growing, dramatic moments are spread through the film: bookshelves (2), river of tiles (4), attention cables (5), staircase (6), looping machine (7), desk (8), handshake web (10), flock of slips (13).
- Sound ideas: paper landing in time with the music, the creak of the growing desk, a low soft note whenever the amber note leaves the desk and a warm one when it returns.
- No text boxes that repeat the narration, and no episode number at the end.

## Accuracy guardrails

- The expert is a picture, not a person; the script says so once.
- "Forgets everything after each answer" is about the conversation, not about training. The bookshelves never change on screen.
- General facts and product behaviour are kept apart. Products are named only for summarizing (Claude) and memory (ChatGPT, Claude); each has a source and a re-check before recording.
- Who resends the conversation differs between products, so the script says "the app, and the computers behind it".
- "Fifty times" is true while nothing has been cut; section 9 covers what happens after that.
- "About four times" holds for the standard attention design; shortcuts and caching are mentioned.
- Attention percentages, odds and similarity scores are invented; the script says "made-up example" and "might".
- The allergy is lost because of the new chat, not because time has passed. Never suggest that a chat fades overnight; section 11 says that an old chat still works later, as long as it fits.
- A new chat has no earlier messages of its own, but memory or chat search may add some. The opening example therefore says that memory is switched off.
- The model gives scores; separate software picks the token. Never show the model itself choosing.
- The list test is a parallel to human memory. The script says that the reasons are different.
- An allergy is health information that some apps do not save by default; the script says so.

## Sources

Twenty-two, listed at the end of the [script](./context-window-narrator-script.md) with what each supports. They include provider documentation (Anthropic, OpenAI, Google), the GPT-3, gpt-oss, attention and RAG papers, and two studies of long texts (*Lost in the Middle*, 2023; *Context Rot*, 2025).

## Open choices for the user

1. **Next episode's teaser.** The script promises "why AI makes things up" (hallucination), which follows from section 13. To promise tools and agents instead, replace the last paragraph of section 14 with: *"But so far, our expert only reads and writes. Today, AI can also search the web, book a table, and work through a task step by step. How does something that only writes text actually do things? That's our next episode."*
2. **Naming ChatGPT and Claude** in sections 9 and 12. They make the film concrete but may date sooner; "some popular apps" would also work.
3. **Length.** To save about a minute, drop the list test in section 10; to save another half minute, cut the engine details of the KV cache in section 7. Recommendation: keep both.

## Later episode: how AI "thinks"

Reasoning and effort levels get under a minute here. A full episode of 10 to 12 minutes is possible if it is wider than the effort setting alone: why writing steps down helps, how a model is trained to do it, whether the visible thinking is what really happened, effort levels and their cost, when more thinking doesn't help, and thinking while using tools. Suggested order: hallucination first, then this.

## Production pipeline

1. The user confirms the choices, then Manus produces one WAV from the spoken-only text.
2. Align it: `scripts/context_window_script_text.py` returns the same structure as `temperature_script_text.py`, so `align_temperature.py` and `build-temperature-audio.py` can be adapted with new paths. Add "mia" to the pronunciation list if it is missing, and map "ChatGPT" and "RAG" as before.
3. Build `series/context-window/`, then QA, music and effects, export and YouTube files, as for Deep Dive 04.

After any change to the script, run `python3 scripts/context_window_script_text.py --write` to regenerate the spoken-only text.
