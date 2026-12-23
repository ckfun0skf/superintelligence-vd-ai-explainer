# Deep Dive 05 — The Context Window and Memory: production plan

**Status:** plan and script v3 ready; waiting for the user's confirmation of the open choices and for the narration audio. No animation or audio work has started.
**Files:** [narration script](./context-window-narrator-script.md) · [spoken-only text for the voice](./context-window-spoken-only.txt) · [Manus voice brief](./context-window-manus-brief.md)
**Promised by:** the end of Deep Dive 04: *"If the model only reads the text in front of it, how can it use what you said ten messages ago, and why does a new chat often start from scratch?"*

## Working title

Recommended: **Why AI Forgets: The Context Window and Memory Explained | Deep Dive 05**

Alternatives:
- Why Your AI Forgets What You Told It
- How ChatGPT "Remembers" You (it doesn't work the way you think)

## The angle

A small mystery: an AI knows on Monday that Mia can't eat peanuts, and on Tuesday suggests peanut ice cream. The film goes behind the screen to find out where the allergy went, solves it in section 9, and puts it right in section 10.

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

## Plain-language rules

- Teach only two terms: *token* and *context window*. Name *retrieval-augmented generation* once, after the idea is clear.
- Cover briefly, inside the story and without extra terms: text becomes tokens and numbers, one run of the network per token, saved work (caching), "thinking", and effort levels.
- No formulas, and no arithmetic to follow. Sizes are given as pages and novels, repetition as "fifty times", and cost as handshakes at a party.
- One new idea per section, always shown with the desk before it is named.
- One viewer activity (a list to remember, section 8), so that people feel the "lost in the middle" effect themselves.

## Running example

Planning a birthday dinner for Mia, who is allergic to peanuts. It is easy to grasp, a lost detail matters, and it gives one object to follow: an amber note, "Mia · no peanuts". The same party supplies the handshakes, the list and the caterer's catalog. The chats are invented and unbranded.

## Sections and timings

About 2,040 spoken words. Expected length: **about 14 to 15 and a half minutes** with pauses and holds (Deep Dive 04: 14:59). The table assumes 143 words per minute overall; the final timings come from the recorded audio.

| # | Section | Starts | ~Length | The one idea | Key visual |
|---|---|---|---|---|---|
| 1 | The peanut mystery | 0:00 | 0:51 | Same AI, but the allergy is gone | The amber thread searches an empty chat and goes out; the plate turns red |
| 2 | The expert at the desk | 0:51 | 1:05 | The model can only use what is on the desk | One lamp in a dark room; bookshelves rise out of sight |
| 3 | What's on the desk? | 1:56 | 0:43 | Hidden page, chat, files and question share it | Sheets land in rhythm, seen from above; pull back to a tiny island of light |
| 4 | One small piece at a time | 2:39 | 1:47 | An answer is written one token at a time; "thinking" is scratch paper | A river of tiles rushes up through the glass figure; the scratch paper becomes a tower |
| 5 | The trick behind the memory | 4:25 | 1:32 | It isn't remembering, it's rereading | Every turn leaves a taller stack: a giant paper staircase |
| 6 | How big is the desk? | 5:58 | 0:48 | The space is limited, but has grown a lot | The desk grows from three sheets to a runway with eight giant books |
| 7 | When the desk is full | 6:46 | 1:22 | Stop, drop, or summarize | The amber note is pushed to the edge, step by step, and falls |
| 8 | Why not a giant desk? | 8:08 | 1:37 | More text costs more, and details get lost | A web of handshakes fills the room; the list test; a paper mountain |
| 9 | A clean desk | 9:45 | 0:44 | A new chat never saw the old one | Wind sweeps the desk clean; the mystery is solved |
| 10 | The notebook | 10:30 | 1:24 | Memory is notes that are put back | A page glides from the notebook to the desk; the dessert changes |
| 11 | The library | 11:54 | 1:30 | Find the right page first | The catalog bursts into slips that flock into glowing islands |
| 12 | Is it on the desk? | 13:24 | 1:19 | Recap, habits, teaser | One unbroken camera flight through every scene |

## Visual approach

- One physical, cinematic room instead of a set of diagrams, in the series' dark style and palette. Three.js suits the desk, the staircase and the islands; the chat windows can reuse the generic one from Deep Dive 04 (`kit4.js`).
- Growing, dramatic moments are spread through the film: bookshelves (2), river of tiles (4), staircase (5), desk (6), handshake web (8), flock of slips (11).
- Sound ideas: paper landing in time with the music, the creak of the growing desk, a low soft note whenever the amber note leaves the desk and a warm one when it returns.
- No text boxes that repeat the narration, and no episode number at the end.

## Accuracy guardrails

- The expert is a picture, not a person; the script says so once.
- "Forgets everything after each answer" is about the conversation, not about training. The bookshelves never change on screen.
- General facts and product behaviour are kept apart. Products are named only for summarizing (Claude) and memory (ChatGPT, Claude); each has a source and a re-check before recording.
- Who resends the conversation differs between products, so the script says "the app, and the computers behind it".
- "Fifty times" is true while nothing has been cut; section 7 covers what happens after that.
- "About four times" holds for the standard attention design; shortcuts and caching are mentioned.
- The list test is a parallel to human memory. The script says that the reasons are different.
- An allergy is health information that some apps do not save by default; the script says so.

## Sources

Eighteen, listed at the end of the [script](./context-window-narrator-script.md) with what each supports. They include provider documentation (Anthropic, OpenAI, Google), the GPT-3, gpt-oss, attention and RAG papers, and two studies of long texts (*Lost in the Middle*, 2023; *Context Rot*, 2025).

## Open choices for the user

1. **Next episode's teaser.** The script promises "why AI makes things up" (hallucination), which follows from section 11. To promise tools and agents instead, replace the last paragraph of section 12 with: *"But so far, our expert only reads and writes. Today, AI can also search the web, book a table, and work through a task step by step. How does something that only writes text actually do things? That's our next episode."*
2. **Naming ChatGPT and Claude** in sections 7 and 10. They make the film concrete but may date sooner; "some popular apps" would also work.
3. **Length.** To save about a minute, shorten section 6 or drop the list test in section 8. Recommendation: keep both.

## Later episode: how AI "thinks"

Reasoning and effort levels get under a minute here. A full episode of 10 to 12 minutes is possible if it is wider than the effort setting alone: why writing steps down helps, how a model is trained to do it, whether the visible thinking is what really happened, effort levels and their cost, when more thinking doesn't help, and thinking while using tools. Suggested order: hallucination first, then this.

## Production pipeline

1. The user confirms the choices, then Manus produces one WAV from the spoken-only text.
2. Align it: `scripts/context_window_script_text.py` returns the same structure as `temperature_script_text.py`, so `align_temperature.py` and `build-temperature-audio.py` can be adapted with new paths. Add "mia" to the pronunciation list if it is missing, and map "ChatGPT" and "RAG" as before.
3. Build `series/context-window/`, then QA, music and effects, export and YouTube files, as for Deep Dive 04.

After any change to the script, run `python3 scripts/context_window_script_text.py --write` to regenerate the spoken-only text.
