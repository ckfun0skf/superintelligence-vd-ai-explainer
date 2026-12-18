# Deep Dive 04 — Temperature & Sampling: production plan

**Status:** plan approved (decisions below); narration script v3 (after two rounds of Manus technical review): [temperature-narrator-script.md](./temperature-narrator-script.md) (supersedes the outline in [03-temperature-and-sampling.md](./03-temperature-and-sampling.md), which stays as the original brief).
**Promised by:** the end of Deep Dive 03 — *"The model gives every possible next token a score — so how does it actually pick one? And why can the same question get a different answer each time? That's where temperature comes in, and it's our next episode."*

## Working title

Recommended: **Why AI Gives Different Answers: Temperature & Sampling Explained | Deep Dive 04**

Alternatives:
- AI Temperature Explained: How a Language Model Picks the Next Word (Deep Dive 04)
- Same Question, Different Answer — Inside LLM Sampling

## Goals

1. **The choice step.** The model only produces scores; a separate *decoding* step turns them into probabilities and picks one token. Show this step in full: scores → softmax → pick.
2. **Temperature.** What the dial actually does (divide the scores by T before softmax), shown on one fixed set of scores so viewers see only the dial's effect, and why it is called "temperature".
3. **Why answers vary — and what else makes them vary.** Sampling, the snowball effect of one early pick, top-k / top-p filters, and the things temperature does *not* control (context, tools, model version, servers).

Recurring idea: **what the model learned (its weights) never changes; the text it reads grows one token at a time, so the scores are recalculated each step; the decoding settings decide how each token is picked from those scores.**

## Audience and format

- Non-technical viewers; standalone (re-explains tokens and next-token prediction in under a minute for search viewers).
- Same visual system as Deep Dive 03 (dark interactive-textbook look, `engine.js` + `kit.js` scene engine, Inter / JetBrains Mono, teal / amber / violet palette), same narrator (Charon), same pipeline.
- **Length:** about 14–15 minutes (~1,950–2,100 spoken words at 140–145 wpm plus ~60 s of animation holds). Narrower topic than Deep Dive 03 (23:27) and 02 (17:33), so shorter, but long enough for every idea to be shown, not told.

## Running examples

- **Continuity example:** "The cat sat on the ___" with Deep Dive 03's bars — **mat 62% · sofa 21% · floor 9% · rug 5%**, plus a visible **"everything else 3%"** — the long tail of the other ~201,000 tokens in gpt-oss-20b's vocabulary (201,088).
- **Real-world example:** a generic AI chat app (no real product branding) asked *"Suggest a name for a cat café in Taipei"* three times → three different answers. This links to the series' Taipei anchor and makes variation feel useful, not broken.
- **Illustrative scores** (logits) that reproduce the bars at T = 1: mat 5.0, sofa 3.9, floor 3.1, rug 2.5, each tail token far below. The same scores are used for every temperature shown. All numbers on screen are labelled *illustrative*.

Worked temperature table — every number comes from one fixed example score set, reproducible with `python3 scripts/temperature-example-numbers.py` (named tokens as above; "everything else" = 84 tokens at −3.0, 1,000 at −7.0, 200,000 at −11.5):

| T | mat | sofa | floor | rug | everything else |
|---|---|---|---|---|---|
| 0.2 | 99.6% | 0.4% | 0.0% | 0.0% | 0.0% |
| 0.5 | 87.7% | 9.7% | 2.0% | 0.6% | 0.0% |
| 1.0 | 62.0% | 20.6% | 9.3% | 5.1% | 3.0% |
| 1.3 | 37.1% | 15.9% | 8.6% | 5.4% | 33.0% |
| 1.5 | 16.6% | 8.0% | 4.7% | 3.1% | **67.7%** |

The last row is the key "too hot" visual: hundreds of thousands of individually tiny tokens add up and swallow the choice — that is where gibberish comes from.

## Section plan (10 sections)

| # | Section | ~Time | What is said (gist) | Main visuals |
|---|---|---|---|---|
| 1 | **Same question, different answers** | 1:10 | Ask an AI the same thing three times → three answers. Is it broken? No — there is a choice step. 30-second reset: an LLM predicts the next token, one at a time. | Generic chat window; a "regenerate" arrow spins and the answer morphs 3×. Then the DD03 loop: "The cat sat on the ?" → token drops in, loop repeats. |
| 2 | **Scores, not answers** | 1:30 | The network's last layer outputs one raw score (a *logit*) for every token in the vocabulary — 201,088 of them. Scores can be negative; they are not yet chances. | The modelBox from DD03 emits a fan of bars that scrolls into a huge ribbon of 201,088 slivers; zoom into the top four. Counter ticks up. |
| 3 | **Turning scores into chances (softmax)** | 1:40 | Softmax: make every score positive (exponent — bigger gaps grow), then share 100% in proportion. Long tail: each tiny, but there are so many. | Bars lift, stretch upward (exponent), then pour into a single 100% strip like liquid; the thin tail segment glows as "everything else 3%". |
| 4 | **Picking one: greedy vs sampling** | 1:50 | Greedy: always take the top — predictable, but can be dull or loop. Sampling: a weighted spin — "mat" comes up about 62 times in 100. | A prize wheel built from the strip (slice size = probability); it spins, the pointer lands; a tally of 100 spins fills to match the bars. Greedy panel loops "…and then I said and then I said…". |
| 5 | **One pick changes the whole answer** | 1:20 | Every token is chosen this way, one after another. A different early pick sends the rest of the answer down a different path. | A branching text tree: "mat" vs "sofa" vs "floor" grow into three different stories; branches light up as the wheel picks. |
| 6 | **The temperature dial** | 2:10 | Before softmax, divide every score by the temperature T. T = 1 changes nothing; T < 1 widens the gaps (the favourite takes over); T > 1 shrinks them (outsiders get a chance). T near 0 ≈ greedy. Formula appears only after the intuition: `softmax(scores ÷ T)`. | The DD03 TEMPERATURE dial again: one fixed set of scores, bars and wheel slices resize live as the needle moves; the score labels visibly get divided ("5.0 ÷ 0.5 = 10"). Table rows above flash at T = 0.2 / 0.5 / 1 / 1.5. |
| 7 | **Why "temperature"?** | 0:50 | The name comes from physics: in a cold system particles settle into the lowest, most likely state; heat lets them jump into unlikely ones. The softmax-with-temperature is the same maths. | Particles in a landscape of valleys (valleys = likely tokens): cold → all in the deepest valley; heat → particles jitter and spill into the others. |
| 8 | **Too cold, too hot** | 1:40 | The same start, "The cat sat on the", continued at T = 0.2 / 0.8 / 1.5, so the quoted percentages come from the same example scores: safe and repetitive → varied and sensible → the long tail takes over and the text falls apart. Temperature adds no knowledge or ability; higher T means more variety, not guaranteed creativity or accuracy. | Three live-typing panels side by side, each with a thermometer and a small wheel using that temperature's chances; the hot one's "everything else" slice grows to ~68% and most spins land in junk. |
| 9 | **Cutting the tail: top-k and top-p — and who sets the dials** | 3:00 | Most apps also trim the list before spinning. Top-k: keep only the k best. Top-p: keep the smallest set whose chances add up to p (e.g. 90%). The kept chances are rescaled to 100%. Full pipeline: logits → ÷T → softmax → top-k/top-p trim → renormalise → sample → append → repeat (with fresh scores). Who sets the dials: not the model (not a weight, never chosen by the model) but the software running it, per request — model makers recommend defaults (gpt-oss: T = 1.0, top-p = 1.0; some models lock them), apps pick hidden defaults or offer style switches, developers and local users set it themselves. Concrete example: the ChatGPT app has no temperature control for users (OpenAI sets it), while OpenAI's API lets the caller send temperature 0–2 per request (some reasoning models accept only the default). | A scissor line slides across the bars (top-k); a running total fills up to 90% (top-p); survivors re-stretch to 100%. Pipeline assembles as a row of labelled stations. |
| 10 | **More than the dial — and the big picture** | 1:40 | Is T = 0 always identical? Usually close, but not guaranteed: ties, server-side number effects, and — far more often — a different context: system instructions, chat history, today's date, tool or search results, model updates. Random seed: same seed + exactly the same everything → same picks. Takeaway: low for exact tasks (extraction, code, facts), higher for brainstorming — rules of thumb, since apps differ. Recap; like & subscribe; next-episode teaser. | "What else changes the answer" checklist flies in around the chat window; a seed dice locks. Final recap strip of the pipeline; animated like/subscribe/bell (reuse DD03 CTA + click sounds). |

Total ≈ 15:20 of narration + holds (trim in the script pass towards ~14–15 min).

## Visual system and new components

Reuse from `series/llm-deep-dive/src` (copy into the new page, do not import across series so each film stays independent): `engine.js` (deterministic `update(t)`, cues, `vis/show/move/draw`), `kit.js` (`tile`, `pill`, `modelBox` with live network, `scoreBars`), the S10 temperature dial, the like/subscribe CTA, `export.js` (now with pruned serialisation) and the offline render script.

New components to build:
- `probStrip` — a 100% horizontal strip with segments that can morph from bars and back.
- `wheel` — prize wheel whose slices follow a probability array, deterministic spins from a hashed seed (so preview and export match).
- `tallyGrid` — 100 tiny cells that fill by sampled token.
- `branchTree` — text tree that grows tokens along curved branches.
- `particleLandscape` — 1-D energy landscape with jittering particles (temperature metaphor); can use the Three.js background layer for depth.
- `typingPanel` — a generic chat/answer panel that types deterministic text with a caret.
- `chatWindow` — generic, unbranded chat UI with a regenerate button.

Motion principles (from the Deep Dive 03 review): no silent gaps longer than ~1.5 s, every narrated idea gets an on-screen action, elements enter with motion (not just fades), aligned grids, nothing overlapping text.

## Sound

- Same voice (Charon) and mix targets as DD03 (voice ≈ −18 dB RMS, music bed ≈ −29 dB, peak −1 dBFS).
- Music: adapt `build-llm-deep-dive-music.py`. Special idea for this episode: **the music follows the dial** — in sections 6–8 the rhythm layer's note choice becomes more random as the on-screen temperature rises (low T = steady arpeggio; high T = scattered notes), kept quiet under the voice.
- Light UI sounds: a soft tick when the wheel's pointer passes slices and a "pop" when a token lands; click sounds for the CTA.

## Accuracy guardrails (carried over and extended)

- Temperature is a **decoding** setting: it never changes the model's weights, knowledge or the scores themselves.
- Do not say "temperature creates randomness" on its own — the randomness comes from sampling; temperature reshapes the distribution that sampling draws from.
- T = 0 is usually implemented as (or approximates) greedy decoding, but identical output is not guaranteed (ties, floating-point and batching effects on servers, changing context).
- Higher temperature ≠ more creative, accurate or intelligent; very high temperature mainly gives the long tail more weight.
- Distinguish temperature from top-k / top-p, the random seed, prompt/context, tools and model versions.
- Do not give universal numeric advice; apps and model families use different ranges and defaults (some reasoning models fix the temperature). Use "lower / higher" wording plus one cited example.
- Label all probabilities as illustrative.

## Sources to cite in the description

- softmax with temperature / Boltzmann distribution — standard ML textbook material (e.g. Goodfellow, Bengio & Courville, *Deep Learning*, 2016).
- Top-k sampling — Fan, Lewis & Dauphin, *Hierarchical Neural Story Generation*, 2018 (arXiv:1805.04833).
- Top-p (nucleus) sampling and the degeneration of greedy text — Holtzman et al., *The Curious Case of Neural Text Degeneration*, 2019 (arXiv:1904.09751).
- gpt-oss recommended sampling parameters (temperature 1.0, top-p 1.0) — openai/gpt-oss README.
- Non-determinism at temperature 0 on inference servers — Thinking Machines Lab, *Defeating Nondeterminism in LLM Inference*, 2025.

## Production pipeline (same as Deep Dive 03)

1. **Script v1** (narration + `[Visual: …]` cues + `HOLD` marks) → `docs/series-planning/temperature-narrator-script.md`.
2. Review with the user (and Manus if wanted) → script v2.
3. **Voice:** Manus generates the Charon WAVs per section.
4. **Align + tighten pauses:** adapt `align-llm-deep-dive.py` / `build-llm-deep-dive-audio.py` → `timing-data.js` (WORDS per section).
5. **Preview page** `series/temperature-sampling/` with 10 sections, chapter rail and per-section preview; build sections 1–10 against the word cues.
6. **QA:** cue check, determinism check, blank/static-frame detector, off-frame text check, per-sentence contact sheets.
7. **Music + SFX** build script → `film-mix.mp3`.
8. **Export:** offline segmented render (`render-…-mp4.cjs`), then thumbnail, title, description and tags in `youtube/`.

## Decisions (agreed 2026-12-17)

1. **Length:** ~14–15 min target (script v1 runs ~13–14 min before pause tightening).
2. **Top-k / top-p:** kept as section 9.
3. **Physics "why temperature" section:** kept as section 7.
4. **Real-world prompt:** "a name for a cat café in Taipei".
5. **Teaser for Deep Dive 05:** *Context windows and memory* — what an AI can "remember" within a chat and why a new chat starts empty. If that alone is too short for a full episode, pair it with a related topic (candidates: how apps add "memory" features and retrieval/RAG on top of the context window; why long context costs more; tools and agents).

## Next steps

1. Review script v1 (and Manus review if wanted) → v2.
2. Voice generation (Charon WAVs per section), then alignment and the preview page `series/temperature-sampling/`.
