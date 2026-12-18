# Why AI Gives Different Answers: Temperature and Sampling

**Version:** v3 (after two rounds of Manus technical review).
**Episode:** Deep Dive 04. Plan: [04-temperature-and-sampling-plan.md](./04-temperature-and-sampling-plan.md).
**Narration language:** English (US). **Voice:** Charon, as in Deep Dives 02 and 03 — calm, warm, clear, unhurried.
**Audience:** viewers with no technical background. Standalone: no earlier episode is required.
**Goals of this episode:**
1. The choice step — the model only gives scores; a separate decoding step turns them into chances and picks one token.
2. Temperature — what the dial really does (divide the scores by T, then softmax), on one fixed set of scores, and why it is called "temperature".
3. Why answers vary — sampling, the snowball effect of one pick, top-k and top-p, and what temperature does *not* control.

**Recurring idea:** what the model learned never changes during any of this. The text it reads grows one token at a time, so its scores are recalculated at every step; the decoding settings decide how each token is picked from those scores.

**Length:** about 2,170 spoken words plus ~70 s of marked holds — roughly 15–16 minutes at 140–145 words per minute, before Deep Dive 03-style pause tightening.
**Conventions:** `[Visual: …]` cues and `[n]` citations are not spoken. A cue marked `HOLD ~N s` needs that much silence after the sentence so the animation can finish. Every new idea is shown on screen before (or while) it is named, never after. All percentages are illustrative and come from one fixed example score set, reproducible with `scripts/temperature-example-numbers.py`.

---

## 1. Same question, different answers

Ask an AI chatbot for a name for a cat café in Taipei. It says: "Whiskers and Oolong." [Visual: a clean, unbranded chat window; the question types itself; the answer streams in.]

Now press the regenerate button on that same message. Same conversation, same words. This time: "Nine Lives Tea House." Once more: "The Sleepy Tabby." [Visual — HOLD ~3 s: a regenerate arrow spins; the answer morphs twice; the three answers stack up side by side.]

Same message. Same model. Three different answers. Is something broken? Not at all. Somewhere inside, there is a moment of choice. And today we're going to watch that moment, step by step. [Visual: the three answers shrink into one glowing point inside the chat window, labelled "the choice".]

First, a thirty-second reminder of how these models write. A language model doesn't produce a whole answer at once. It reads the text so far, predicts the next small piece — called a token — adds it to the text, and repeats. [Visual: "The cat sat on the ?" — "mat" drops into the slot; a new "?" appears; the loop runs three times, faster each time.]

So every answer is built from many small choices, one token at a time. The question is: how is each one chosen?

## 2. Scores, not answers

Here is the surprise. The neural network never actually says "the next word is mat". What it gives back is a score for every token it knows. [Visual: the model box from Deep Dive 03, its network pulsing; a fan of bars sprays out of its right side.]

How many tokens is that? For an open model like gpt-oss, about two hundred thousand — two hundred and one thousand and eighty-eight, to be exact. Every one of them gets a score, every single time. [Visual — HOLD ~3 s: the fan becomes a ribbon of thin slivers racing past; a counter spins up to 201,088.][1]

For "The cat sat on the", the top scores might look like this. "Mat" scores 5.0. "Sofa", 3.9. "Floor", 3.1. "Rug", 2.5. And far below them sits a huge crowd: hundreds of thousands of tokens that make little sense here, like "banana", "seventeen", or half a word in Japanese. [Visual: the ribbon slows and zooms into the top four bars with their scores; the camera pulls back to show the long, low crowd behind them, a few odd examples flickering.]

These raw scores are called logits. They are not chances yet. They can even be negative. A score only means something compared with the others. [Visual: a few tail scores tick below zero; a "logits = raw scores" label pins to the bars.]

## 3. Turning scores into chances

The network's job ends here. The next step — the decoding step, the part that does the choosing — takes those scores and applies something called softmax, to turn them into chances. It does two simple things. [Visual: the four top bars and the crowd behind them, ready.]

First, every score goes through a function that grows very fast. Each extra point of score makes a token about two point seven times bigger. So small differences in score become big differences in size, and every value becomes positive. [Visual — HOLD ~4 s: the bars stretch upward; "mat" grows tallest by far; "+1 point → ×2.7" pops between "mat" and the next bar.]

Second, all of those values are added up, and each token gets its share of a hundred percent. [Visual: the stretched bars pour, like liquid, into a single horizontal strip marked 0% to 100%.]

The result: "mat" gets sixty-two percent. "Sofa", twenty-one. "Floor", nine. "Rug", five. [Visual: four coloured segments settle in the strip with their percentages.]

And everything else? Each of those two hundred thousand tokens gets a tiny sliver, often far less than one in a million. But there are so many of them that together, they still add up to about three percent. [Visual — HOLD ~3 s: a thin glowing segment at the end of the strip, labelled "everything else · 3%", magnifies to reveal thousands of hair-thin stripes.]

Keep an eye on that thin slice. Later, it's going to matter a lot.

## 4. Picking one: greedy or sampling

Now we have chances. But one token still has to be picked. There are two basic ways to do it. [Visual: the 100% strip lifts and hovers between two paths labelled GREEDY and SAMPLING.]

The first is called greedy decoding: always take the top choice. "Mat", every single time. It's predictable, which is useful. But always taking the single safest word can make writing dull, and sometimes it gets stuck, repeating the same phrase over and over. [Visual: the greedy path always grabs "mat"; a small text panel loops "and then the cat sat on the mat, and then the cat sat on the mat, and then…" until it fades.][2]

The second is called sampling. Picture a prize wheel, where each token gets a slice as big as its chance. "Mat" covers sixty-two percent of the wheel, "sofa" twenty-one, and so on, down to that thin sliver for everything else. Spin it, and wherever the pointer stops, that's the next token. [Visual — HOLD ~4 s: the strip curls into a wheel; it spins, ticks past the slices, and stops on "mat".]

Spin once, and you might get "mat". Spin again, maybe "sofa". Spin a hundred times, and "mat" comes up roughly sixty times — maybe fifty-eight, maybe sixty-five. Spin thousands of times, and the share settles very close to sixty-two percent, just as the chances say. [Visual: the wheel spins rapidly; a grid of 100 small cells fills colour by colour and lands on a realistic, slightly-off count (e.g. mat 59, sofa 23, floor 10, rug 5, other 3); then a counter races to 10,000 spins and the shares settle onto the bars.]

So sampling isn't wild guessing. Likely tokens still win most of the time. But less likely ones get their turn too.

## 5. One pick changes the whole answer

Here's why that matters so much. The model doesn't spin just once. It spins for every single token in the answer. [Visual: the wheel shrinks and repeats along a line of growing text, one small wheel per token.]

And each pick becomes part of the text the model reads next. Pick "mat", and the story might continue: "…on the mat and fell asleep in the sun." Pick "sofa" instead, and it might go: "…on the sofa, waiting for its owner to come home." [Visual — HOLD ~4 s: a branching tree grows from "The cat sat on the"; two branches, "mat" and "sofa", each grow their own different sentence, token by token.]

One different choice early on, and every word after it can change. That is how the same question can lead to "Whiskers and Oolong" one time, and "The Sleepy Tabby" the next. [Visual: the tree zooms out into the three café names from the opening, each at the tip of its own branch.]

And notice what did — and didn't — change. Everything the model learned stayed exactly the same. But once a different token was added, the text it was reading changed, and so did its scores for the next token. The same model simply continued from a different starting point. [Visual — HOLD ~3 s: the model box glows steadily, its dials locked; on the "mat" and "sofa" branches, the next set of score bars is visibly different.]

## 6. The temperature dial

So far, we've used the chances exactly as they come out of the model's scores. But there's a dial that reshapes them before the wheel is spun. It's called temperature. [Visual: the TEMPERATURE dial from Deep Dive 03 swings in beside the bars, needle at 1.]

Here's everything it does. Before softmax, every score is divided by the temperature. [Visual — HOLD ~3 s: the four scores lift up; a "÷ T" tag slides under each.]

At a temperature of one, dividing by one changes nothing. The chances are exactly what we just saw: sixty-two, twenty-one, nine, five. [Visual: needle at 1.0; bars and wheel unchanged.]

Now turn it down to one half. Dividing by a half doubles every score. "Mat" goes from five to ten, "sofa" from three point nine to seven point eight. The gap between them doubles too, and remember, after softmax, gaps turn into big differences. So "mat" jumps to about eighty-eight percent, and the crowd at the bottom almost disappears. [Visual — HOLD ~4 s: needle swings to 0.5; the score labels rewrite ("5.0 ÷ 0.5 = 10"); the "mat" bar surges, the wheel's "mat" slice swallows most of the circle.]

Turn it further down, toward zero, and the top token takes almost everything. That's basically greedy decoding again. [Visual: needle at 0.2; "mat" at 99.6%; the wheel becomes one solid colour.]

Now turn it up, past one. Dividing by a bigger number shrinks all the scores toward each other. The gaps shrink, so the chances spread out. "Sofa", "floor" and "rug" get bigger slices. [Visual: needle swings to 1.3; bars level out; the wheel's slices even up.]

So temperature doesn't add anything new. It takes the same scores and makes the favourites more dominant, or less. [Visual — HOLD ~3 s: the needle sweeps slowly from low to high and back; bars and wheel breathe in sync.]

If you like formulas, here's the whole idea. First, divide each score by the temperature. Then apply softmax, to turn those adjusted scores into chances. [Visual: "chances = softmax( scores ÷ T )" writes itself under the bars — the "÷ T" part lights first, then the softmax bracket — each part linked to the matching animation.][3]

## 7. Why "temperature"?

Why would a dial in an AI be called "temperature"? The name comes from physics. [Visual: the bars dissolve into a landscape of valleys; the deepest valley is labelled "mat", others "sofa", "floor", "rug", and a long plateau "everything else".]

Imagine particles bouncing around a landscape of valleys. A higher score is like a deeper valley. When it's cold, they don't have much energy, so they settle into the deepest valley and stay there. [Visual: blue particles slide down and pile up in the "mat" valley, barely moving.]

Heat them up, and they start jumping around. Now they often land in the shallower valleys too, and some wander far out onto the plateau. [Visual — HOLD ~4 s: particles turn orange and jitter; they hop into "sofa", "floor", "rug", and a few drift across the plateau.]

The maths physicists use to describe this is the same maths as softmax with temperature. It's only an analogy — there are no particles inside the model. But the idea carries over. Low temperature: settle on the most likely choice. High temperature: explore the unlikely ones. [Visual: the landscape folds back into the bars; a small thermometer replaces the dial's centre.][3]

## 8. Too cold, too hot

Let's see what this means for real writing. Same model, same start — "The cat sat on the" — continued at three different temperatures. [Visual: three panels side by side, each starting with "The cat sat on the" and its own thermometer: 0.2, 0.8, 1.5; a small wheel under each panel uses that temperature's chances from our example.]

Very cold, and the writing plays it safe. At zero point two, "mat" wins almost every time, and the same start will often give almost the same sentence again. Some models can even get stuck in a loop. [Visual: the cold panel's wheel is nearly all "mat"; it types "The cat sat on the mat. It was warm. The cat sat on the mat. It was warm…"]

In the middle, the writing is still sensible, but it has some variety. Sometimes it's "mat", sometimes "sofa": "The cat sat on the sofa of a little tea shop in Da'an, watching the rain." [Visual: the middle panel's wheel lands on "sofa" and the line types; a second try lands on "mat" and types a different, equally sensible line.]

And very hot? Remember that thin slice for everything else? At a temperature of one point five, in our example, "mat" falls to about seventeen percent, and that crowd of two hundred thousand unlikely tokens, together, grabs about two-thirds of the wheel. One spin after another lands in nonsense, and the text falls apart. [Visual — HOLD ~5 s: the hot panel's wheel shows the "everything else" slice ballooning to ~68%; the panel types "The cat sat on the umbrella seventeen oolong purr-ly mathematics…" as each spin lands in the crowd.]

So here's the important part. Temperature can't add knowledge or ability the model doesn't have. A higher temperature gives more variety, but that doesn't guarantee answers that are more creative, more accurate, or better. At each step, it only reshapes the chances, over the very same scores. [Visual: three crossed-out tags — "more knowledge", "guaranteed creative", "more accurate" — and two kept tags: "more variety" and "reshapes the chances".]

## 9. Cutting the tail: top-k and top-p

Because that long crowd of unlikely tokens can cause trouble, many apps trim it after the chances are worked out, before the wheel is spun. Two common ways are called top-k and top-p. [Visual: the bars return, with the long crowd behind them.]

Top-k is the simplest: keep only the k most likely tokens, say the top forty, and drop the rest. [Visual: a scissor line slides in after the 40th bar; the crowd behind it fades.][4]

Top-p is a bit smarter, and it works on the chances. Start from the most likely token and keep adding the next one's chance, until the running total reaches a chosen amount, say ninety percent. Keep those, drop everything else. When the model is very sure, only a few tokens make the cut. When it's unsure, more of them do. [Visual — HOLD ~4 s: a running total fills a bar: mat 62%, plus sofa 83%, plus floor 92% — stop; the cut snaps in after "floor". A second example with flatter bars keeps a dozen tokens.][5]

Either way, the tokens that survive share the full hundred percent again, and then the wheel is spun. [Visual: the three survivors stretch to fill a whole new wheel: mat ≈67%, sofa ≈22%, floor ≈10%.]

So here's the full journey of one token. The model gives scores. The scores are divided by the temperature. Softmax turns them into chances. Top-k or top-p trims the list, and the survivors share a hundred percent again. One token is picked, added to the text, and the whole thing starts again, with fresh scores. [Visual — HOLD ~5 s: a row of stations assembles left to right — SCORES → ÷ TEMPERATURE → SOFTMAX → TRIM (top-k / top-p) → SHARE 100% AGAIN → PICK → ADD TO TEXT — and loops back to the start.]

So who sets these dials? Not the model. Temperature isn't something the model learned during training, and the model never chooses it. It's a setting in the software that runs the model, and it can be different for every request. [Visual: the model box, its dials locked, on one side; a separate control panel labelled DECODING SETTINGS, with temperature and top-p sliders, wired to the wheel — not to the model.]

The people who build a model often recommend a starting point, because that's how they tested it. For example, the makers of gpt-oss recommend a temperature of one, with top-p also set to one, which means no trimming at all. Some models even lock these settings. [Visual: a settings card: "gpt-oss · recommended: temperature 1.0 · top-p 1.0"; a second, generic model card with a small lock on its sliders.][1]

Then the app decides what you actually get. In most chat apps, the company picks these settings behind the scenes, and you never see them. Some apps offer a style choice, like "more precise" or "more creative", which may change the temperature along with other things. And programmers building their own apps, or people running a model on their own computer, can usually set the temperature themselves, every time they ask. [Visual — HOLD ~4 s: three lanes feed the control panel — MODEL MAKER (recommended default), APP (hidden default or a style switch), PROGRAMMER / YOU (a temperature box on a request form, a slider in an app on a laptop).][7][8]

Take ChatGPT as an example. At the time we made this video, the ChatGPT app has no temperature setting for you to change. OpenAI chooses it behind the scenes, and it may differ from model to model. But OpenAI also lets programmers build their own apps on top of the same models. Their app sends each message to OpenAI's computers through what's called an API — think of it as an order form that one program fills in for another. And on that order form, there's often a box for temperature. Which values are allowed depends on the company and on the model: some newer models that think step by step before they answer only accept their default. So the same model can run with different temperatures, depending on who's asking and how. [Visual — HOLD ~5 s: split screen. Left: a generic phone chat window labelled "ChatGPT app", its settings sheet open with no temperature slider and a small "set by OpenAI" lock. Right: a small "your own app" window folds a message into a paper order form labelled "API = an order form between programs"; the form shows "message: …" and a highlighted "temperature: 0.2" box that rewrites to "1.2", then flies to the model; a second model card beside it shows its temperature box greyed out ("default only"). The same model box sits under both sides.][7][9]

## 10. More than the dial

So what about a temperature of exactly zero? You can't divide by zero, so most systems treat zero as a special switch: just take the top token every time — greedy decoding. Will that always give exactly the same answer? Usually close, but not guaranteed. [Visual: the dial clicks to 0 and a small "→ greedy" switch flips; two answers side by side, almost identical, one word highlighted differently.]

Two tokens can be almost tied. And on big servers, tiny differences in how the numbers are calculated can tip a near-tie one way or the other. [Visual: two bars neck and neck; a tiny nudge flips which is taller.][6]

But the biggest reason answers change usually isn't the dial at all. It's what the model is reading. Different hidden instructions from the app, a longer chat history, today's date, the result of a web search, or a newer version of the model — any of these changes the scores themselves. [Visual — HOLD ~4 s: cards fly in around the chat window — "instructions", "chat history", "date", "search results", "model version" — and the bars underneath reshuffle.]

And the spins themselves come from a random number generator, which starts from a number called a seed. If the system lets you set the seed, and the settings, the input, the model version and the computers running it all stay the same, you can often get the same picks again. [Visual: a die with "seed 42" locks; a checklist ticks — seed, settings, input, model version, servers; two identical answer strips appear side by side.]

So what should you take away? For tasks with one right answer, like pulling out facts, writing code or sorting data, a lower temperature makes the output more consistent from one try to the next. But consistent isn't the same as correct: a low temperature can repeat the same mistake every time, so checking still matters. For brainstorming or stories, a higher one gives more variety. These are rules of thumb, and every app uses its own settings. [Visual: two cards on either side of the dial — "lower: more consistent (not more correct)" for facts, code, sorting; "higher: more variety" for ideas, stories; a small "still check the facts" tag under the low card.]

Let's put it all together. The model scores every possible next token. Temperature reshapes those scores. Softmax turns them into chances. Trimming cuts the unlikely tail. And a spin of the wheel picks one. Then the text grows by one token, the model scores again, and it repeats, token after token. What the model learned never changes. What changes is the text it's reading, and how each token is chosen. [Visual: the full pipeline lights up once, end to end; the three café names from the opening appear at the end of three branches.]

If this helped you understand why AI answers can change, please like the video and subscribe. [Visual: Like / Subscribe / bell, centred, with the animated cursor clicks.]

One more question. If the model only reads the text in front of it, how can it use what you said ten messages ago — and why does a new chat often start from scratch? That's the context window: the text the model is given to read right now. It's our next episode. [Visual: a chat history scrolls up into a glowing frame labelled CONTEXT WINDOW; the oldest messages slide out of the top edge and fade.]

---

## Pronunciation guide for narration (not spoken)

| Written | Say |
|---|---|
| gpt-oss | "G-P-T O-S-S" |
| logits | "LOH-jits" |
| softmax | "soft-max" |
| top-k / top-p | "top-K" / "top-P" |
| API | "A-P-I" (spell it) |
| Da'an (Taipei district) | "Dah-ahn" |
| Oolong | "OO-long" |
| 201,088 | already written out in words in the script |

## Visual-production notes (not spoken)

- **One fixed score set drives every number in the film** (illustrative, not measured from a real model), so the dial's effect is the only thing that changes within a step. Reproduce or change it with `python3 scripts/temperature-example-numbers.py`.
  - Named tokens: mat 5.0, sofa 3.9, floor 3.1, rug 2.5.
  - "Everything else" (201,084 tokens) as three tiers: 84 tokens at −3.0, 1,000 at −7.0, 200,000 at −11.5 (3.0% in total at T = 1).
  - Pipeline: logits → ÷ T → softmax → top-k / top-p → renormalise → sample.

  | T | mat | sofa | floor | rug | everything else |
  |---|---|---|---|---|---|
  | 0.2 | 99.6% | 0.4% | 0.0% | 0.0% | 0.0% |
  | 0.5 | 87.7% | 9.7% | 2.0% | 0.6% | 0.0% |
  | 1.0 | 62.0% | 20.6% | 9.3% | 5.1% | 3.0% |
  | 1.3 | 37.1% | 15.9% | 8.6% | 5.4% | 33.0% |
  | 1.5 | 16.6% | 8.0% | 4.7% | 3.1% | 67.7% |
- **Section 4:** the 100-spin tally must show a realistic, slightly-off count (not exactly 62/21/9/5); only the 10,000-spin counter converges onto the bars. Use a fixed seed so preview and export match.
- **Section 4:** the greedy loop is a caricature of the repetition problem documented for greedy and beam search; label it "can happen", not "always happens".[2]
- **Section 9:** top-p works on probabilities after softmax: running total 62.0 → 82.6 → 91.9% ≥ 90%; survivors renormalise to 67.5 / 22.5 / 10.1% (shown as ≈67 / ≈22 / ≈10).
- **Section 5:** show that the *next* step's score bars differ between the "mat" and "sofa" branches (weights fixed, context different).
- **Section 10:** temperature 0 is described as a special switch to greedy decoding, separate from the low-temperature limit of the formula (division by zero is undefined).
- **Section 8:** all three panels continue the same prefix ("The cat sat on the"), so the percentages quoted come from the same example score set; the continuations themselves are illustrative.
- **Section 9, who sets the dial:** temperature is a per-request decoding parameter, never a model weight. Allowed ranges and defaults differ between APIs (for example 0–2 in some, 0–1 in others) and some reasoning models fix it. The three lanes stay generic. The ChatGPT example names the product in words only: no logos, and no copy of its real interface (use the series' own generic chat-window style with a text label). API is defined in plain words on first use ("an order form that one program fills in for another"); "reasoning models" is said as "models that think step by step before they answer". **Re-check before recording:** that the ChatGPT app still has no user temperature control, which temperature values the OpenAI API accepts (0–2 at the time of writing; the narration no longer quotes the range), and that some reasoning models still accept only the default.
- **Section 10:** keep the T = 0 caveat short and non-technical; do not name specific products' temperature ranges.
- **Through-line:** the wheel appears in sections 4, 5, 6, 8 and 9; the "?" slot from Deep Dive 03 appears in sections 1, 5 and 10.
- **Music:** in sections 6–8 the rhythm layer's note choice follows the on-screen temperature (steady at low T, scattered at high T), kept quiet under the voice.

## Sources (not spoken)

[1]: https://github.com/openai/gpt-oss "openai/gpt-oss README (o200k_harmony tokenizer; recommended sampling: temperature 1.0, top-p 1.0)"
[2]: https://arxiv.org/abs/1904.09751 "Holtzman et al., The Curious Case of Neural Text Degeneration (2019): repetition under greedy/beam search; nucleus (top-p) sampling"
[3]: https://www.deeplearningbook.org/ "Goodfellow, Bengio & Courville, Deep Learning (2016): softmax; temperature / Boltzmann distribution"
[4]: https://arxiv.org/abs/1805.04833 "Fan, Lewis & Dauphin, Hierarchical Neural Story Generation (2018): top-k sampling"
[5]: https://arxiv.org/abs/1904.09751 "Holtzman et al. (2019): top-p (nucleus) sampling"
[6]: https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ "Thinking Machines Lab, Defeating Nondeterminism in LLM Inference (2025)"
[7]: https://platform.openai.com/docs/api-reference/chat/create "OpenAI API reference: temperature and top_p as per-request parameters (temperature 0–2)"
[8]: https://docs.anthropic.com/en/api/messages "Anthropic Messages API: temperature as a per-request parameter (0–1)"
[9]: https://platform.openai.com/docs/guides/reasoning "OpenAI reasoning models guide (parameter support differs from non-reasoning models)"
