# Inside a Language Model: Tokens, Embeddings and Transformers

**Version:** v2 (rewrite of `llm-deep-dive-narrator-script.md`, which stays unchanged for comparison).
**Narration language:** English (US). **Voice:** Charon, as in Part 02 — calm, warm, clear, unhurried.
**Audience:** viewers with no technical background who have watched (or not) the neural-network episode.
**Goals of this episode:**
1. Tokenizer — how it works, and how it is trained.
2. Embeddings, Transformer blocks and Query/Key/Value — how they work, and how they are trained.
3. A recurring reminder: the model's only job is to predict the next token — and a next token can be a command that asks the product to call a tool.

**Length:** about 2,250 spoken words, roughly 16 minutes at 140 words per minute, plus visual holds (similar to Part 02).
**Conventions:** `[Visual: …]` cues and `[n]` citations are not spoken. Each idea gets one caveat at most; production notes never appear inside the voice-over.

---

## 1. One job: the next token

Last time, we saw how a neural network can learn a task: take in numbers, compare its answer with the right one, and slowly adjust its weights. [Visual: the Part 02 network, its dials settling.]

A large language model is a neural network too. And at its heart, it has one job: look at some text, and predict what comes next. [Visual: "The cat sat on the" — a glowing "?" slot at the end.]

Not a whole answer. Just the next small piece. The model scores every piece it knows, one is chosen, it is added to the text — and the model predicts again. [Visual: "mat" drops into the slot; a new "?" appears; the loop repeats three times, faster each time.]

Explanations, poems, code, travel plans: all of it is built this way, one piece at a time. [Visual: four different replies grow piece by piece in parallel.][2]

Keep that idea in mind, because by the end of this video you'll see that even when an AI checks the weather or searches the web, it is still doing exactly this: predicting the next piece.

To see how, we need to answer three questions. What are these "pieces"? How does the network turn them into numbers it can work with? And how does it learn which piece should come next?

## 2. The tokenizer: cutting text into pieces

A neural network can only work with numbers. So before anything else, text has to be cut into pieces, and each piece has to get a number. The tool that does this is called a tokenizer, and each piece is called a token. [Visual: a sentence slides into a machine labelled TOKENIZER; coloured tiles come out, each with a number.]

Why not just use whole words? Because there are far too many of them: names, typos, new slang, other languages, code. A list of every possible word would never be finished. [Visual: a word list scrolls endlessly; "Taipei101", "lol", "def main():" fly past.]

Why not single letters, then? Because then even a short sentence becomes a very long chain, and the model has to work much harder to see which letters belong together. [Visual: the same sentence explodes into dozens of single-letter tiles.]

Tokenizers find a middle ground. Common words stay whole. Rarer words are split into reusable parts. So "playing" might become "play" plus "ing", and a word the tokenizer has never seen can still be built from smaller pieces it knows. [Visual: "playing" → "play" + "ing"; "unbelievably" → "un" + "believ" + "ably".]

Each piece then gets an ID number. That number is just a label — like a ticket number at a counter. Token 412 is not "bigger" or "more important" than token 7. [Visual: tiles flip to show IDs; a "412 > 7?" check is crossed out.]

## 3. How a tokenizer is trained

So where does the list of pieces come from? Nobody writes it by hand. It is learned from text, using a simple counting method. One popular version is called Byte Pair Encoding, or BPE. [Visual: title card "Byte Pair Encoding" built from merging letter tiles.]

Let's train a tiny one. Our whole training text is four words: "play", "playing", "player" and "played". We start by splitting everything into single characters. [Visual: the four words as rows of letter tiles.]

Now we count every pair of neighbours. "p" next to "l" appears four times. So does "l" next to "a", and "a" next to "y". [Visual: a tally board counts pairs; the top pairs glow.]

We take the most common pair and merge it into one new piece: "p" plus "l" becomes "pl". We write that down as rule number one. [Visual: every "p l" snaps into one "pl" tile; "Rule 1: p + l → pl" appears in a rule book.]

Then we count again, and merge again. "pl" plus "a" becomes "pla". Then "pla" plus "y" becomes "play". [Visual: tiles snap together twice more; rules 2 and 3 are added.]

Keep going, and other frequent pairs merge too — "i" with "n", then "in" with "g", making "ing". [Visual: "ing", "er" and "ed" form at the ends of the words.]

That is the entire training method: count neighbouring pairs, merge the most common one, write down the rule, repeat. [Visual: a four-step loop — Count, Merge, Record, Repeat — spins.]

A real tokenizer does this over a huge amount of text — books, websites, articles, code — and keeps merging until its list reaches a chosen size. For example, the published tokenizer of OpenAI's gpt-oss models has about two hundred thousand entries. [Visual: the rule book thickens into a library; a counter rolls up to 201,088.][3][11]

That list is the vocabulary. It contains whole words, word parts, punctuation, spaces, and a few special tokens used to mark things like the start of a message — remember those, because they come back later. [Visual: a vocabulary shelf with labelled sections; a few special tokens glow amber.]

Two important details. First, once trained, the rules are frozen and saved. When you type a message, the tokenizer simply applies the rules; it does not learn anything new. Second, training the tokenizer is a separate job from training the neural network. The tokenizer is built first, and then it stays the same. [Visual: the rule book locks; an arrow points from it to a separate, larger "model training" stage.][1]

## 4. Embeddings: giving each token a meaning-shaped list of numbers

Now our sentence is a row of ID numbers. But an ID is only a label. To calculate with it, the model turns each ID into a list of numbers called an embedding. [Visual: the ID tiles move toward a huge table.]

Picture a giant table with one row for every token in the vocabulary. The ID simply says which row to read. The row is a long list of numbers — in gpt-oss-20b, two thousand eight hundred and eighty of them for every token. [Visual: ID 412 highlights row 412; its numbers stream out as a bar code of values.][3][4]

How does the model know what numbers belong in each row? At the very start of training, it doesn't. Every row is filled with small random numbers. "Cat" and "dog" are as unrelated as "cat" and "carburettor". [Visual: tokens scattered randomly in a 2-D "meaning map".]

Then training begins — we'll see exactly how in a moment — and every row is nudged, millions of times. Tokens that appear in similar situations end up with similar numbers. So "cat" drifts toward "dog", "Monday" toward "Tuesday", and "Taipei" toward "Tokyo". Nobody labels these; the closeness emerges because it helps the model predict text. [Visual: the scattered points slowly gather into clusters — animals, weekdays, cities.][12]

There is one problem a table can't solve on its own. The word "bank" gets the same row whether you mean a river bank or a bank that holds money. The table gives every token a starting point, but the meaning still depends on the words around it. [Visual: "river bank" and "money bank" both pull the same row.]

That is the job of the next part: the Transformer.

## 5. The Transformer: letting tokens look at each other

A Transformer is the main body of the model. It takes the row of token vectors and updates each one, using the other tokens in the sentence. [Visual: the token vectors enter a tall stack of identical blocks.]

The key step inside it is called attention. Take the sentence: "The cat was tired, so it slept." When the model updates the word "it", it would help to look back at "cat". Attention lets each token decide which other tokens to look at, and how much. [Visual: "it" sends out beams; the beam to "cat" is the brightest.]

To do this, each token's vector is turned into three new vectors, by three learned sets of weights. They are called the Query, the Key, and the Value. [Visual: one token vector splits into three coloured vectors: Q, K, V.]

Think of it like a library. The Query is what this token is looking for. The Key is what each token offers — like the label on a book's spine. The Value is the actual content inside the book. [Visual: "it" holds up a Query card; every other token shows a Key label; Values sit behind them like book pages.]

The model compares the Query of "it" with the Key of every earlier token, and gets a score for each. Higher scores mean a better match. [Visual: score bars rise above "The", "cat", "was", "tired" — "cat" tallest.]

Those scores are turned into percentages that add up to one hundred. Here, imagine sixty-five percent for "cat", twenty-five for "tired", and smaller amounts for the rest. [Visual: the bars convert into a pie that sums to 100%.]

Then the Values are blended using those percentages. The result is a new vector for "it" that now carries information from "cat". The token "it" has, in a sense, found out what it refers to. [Visual: Values flow into "it" in proportion to the pie; "it" changes colour toward "cat".][6]

A model does this many times in parallel. Each of these "attention heads" has its own Query, Key and Value weights, so different heads can pick up different kinds of relationships. Their results are combined. [Visual: several heads, each drawing its own pattern of beams, merge their results.]

Two more details. Each token only looks at itself and the tokens before it — never ahead. That matters, because the model is trying to predict what comes next, and peeking at the answer would be cheating. And the model is also told each token's position, so "dog bites man" and "man bites dog" are not treated as the same thing. [Visual: future tokens are greyed out behind a curtain; position markers 1, 2, 3 attach to the tokens, then swap.][5][6]

After attention, each token passes through a small neural network of its own — exactly the kind of layer we met in the last episode. Attention mixes information between tokens; this step processes each token further. Together they make one Transformer block. [Visual: inside one block — an "attention" stage, then a "feed-forward" stage of familiar neurons.]

Then the blocks are stacked — gpt-oss-20b has twenty-four of them. Each block refines the vectors a little more. By the top of the stack, the "bank" in "river bank" and the "bank" in "money bank" have become very different vectors. [Visual: the two "bank" vectors start identical at the bottom and drift apart block by block.][3][4]

Finally, the vector at the last position is compared against every token in the vocabulary, producing a score for each one. Those scores are the model's prediction for the next token. [Visual: the last vector shines onto the vocabulary shelf; "mat 62%", "sofa 21%", "floor 9%" light up.]

## 6. How the whole thing is trained

So far, we've described what happens when the model runs. But who decided the embedding numbers, or the Query, Key and Value weights? No one did. They are all learned, at the same time, from one simple exercise: predict the next token. [Visual: every learnable part — embedding table, Q/K/V weights, feed-forward layers — glows with dials.]

Take a sentence from the training text: "The cat sat on the mat." Hide the last word. The model reads "The cat sat on the" and predicts. Early in training, it might give "mat" only a tiny chance. [Visual: the prediction bars show "mat" at 2%; the true answer "mat" waits in a target slot.]

Just like in the last episode, the training system measures the mismatch — the loss — and sends a correction backward through the network. But this time the correction travels through everything: the final scores, every Transformer block, every Query, Key and Value weight, and all the way back to the embedding rows of the words in the sentence. [Visual: a red wave flows backward from the output, down through the stack of blocks, into Q/K/V, and into the embedding table, where a few rows light up.]

Every one of those numbers is nudged a tiny amount in the direction that would have made "mat" more likely. [Visual: thousands of dials turn very slightly; "mat" rises from 2% to 3%.][6]

Here is the remarkable part. Nobody tells a Query to look for the subject of a sentence, or a Key to advertise "I am a noun". If a certain way of looking at earlier tokens helps predict the next word, the gradients gradually push the weights toward it. Useful patterns emerge because they reduce the loss. [Visual: the attention beams for "it", random at first, sharpen over training until they point at "cat".]

And the training text supplies its own answers. Every position in every sentence is a small exercise: given everything before, what comes next? So one sentence holds many lessons, and the model can practise on all of them at the same time. [Visual: "The cat sat on the mat" lights up as five separate prediction exercises, each with its future hidden.][6]

Now multiply that by trillions of tokens of text: books, articles, websites, code, conversations. Repeat the predict-compare-adjust cycle billions of times. This stage is called pretraining. [Visual: the single sentence zooms out into an ocean of text; a counter of updates spins.][7]

Notice what changes and what doesn't. During pretraining, the embedding table and the Transformer's weights change. The tokenizer's rules do not; they were fixed before training began. [Visual: the tokenizer rule book stays locked while the model's dials move.]

## 7. Why one model can do so many things

Why would predicting the next word teach a model to summarise, translate, or explain? Because to predict text well, it helps to pick up the patterns inside it. To predict the end of a recipe, it helps to know how recipes work. To predict the next line of a proof, it helps to follow the logic. [Visual: three text snippets — a recipe, a translation, a short proof — each with its next token being predicted.]

That's why the same trained network can answer "Translate this into French" and "Summarise this in three points". Different words in the prompt steer the same prediction machine toward different kinds of continuation. [Visual: one model; the instruction card swaps; the continuation changes.][7]

This is also its limit. The model produces what is likely, given the patterns it learned. Likely is not the same as true. A smooth, confident sentence can still be wrong. [Visual: a fluent answer with one highlighted wrong fact and a "not verified" tag.]

## 8. From text predictor to assistant

A pretrained model is good at continuing text, but it isn't yet a helpful assistant. Ask it a question and it might just continue with more questions. [Visual: "What is photosynthesis?" continued by "What is respiration? What is…"]

So it is trained further, on examples of conversations: a request, followed by a good response. This is called instruction tuning. Often, people also compare two answers and pick the better one, and that preference guides more training. [Visual: instruction–response pairs feed in; two answers side by side, a human picks one; the dials nudge.][8]

But notice: the job still hasn't changed. The conversation is turned into tokens — including those special tokens that mark where the user's message ends and the assistant's reply begins. And the model still does one thing: predict the next token. [Visual: a chat transcript dissolves into tokens with amber markers like ‹user›, ‹assistant›; the "?" slot sits after ‹assistant›.]

## 9. When the next token is a command

Now for the surprising part. Suppose you ask: "Plan a day in Taipei. Will it rain tomorrow?" The model can't know tomorrow's weather. It was trained on old text, and it can't see the internet. [Visual: the Taipei request; a cloud icon with a "?".]

But the AI product around the model can give it tools — a weather service, a search engine, a calendar. The product describes these tools to the model, in text, as part of the conversation. [Visual: tool cards appear in the context: "weather(city, date)", "search(query)".]

So the model does what it always does: it predicts the next token. Only this time, the most likely next tokens are not a sentence for you. They are a special marker, followed by a structured request: call the weather tool, city Taipei, date tomorrow. [Visual: tokens appear one by one: ‹tool call› weather ( city: "Taipei", date: "tomorrow" ).][3][9]

The model itself never runs anything. The application watches the tokens, spots the tool-call marker, and runs the real weather service. [Visual: the application catches the command and sends it to an external weather server.]

The forecast comes back, and the application adds it to the conversation, as more tokens. [Visual: "Rain likely after 3 pm" flows back into the context as token tiles.]

And then — once again — the model predicts the next token. Now it can write: "Rain is likely in the afternoon, so let's plan the hike for the morning." [Visual: the reply grows token by token, using the forecast.]

From the outside, it looks as if the AI went and checked the weather. On the inside, it was the same single skill all along: predicting the next token. Sometimes that token is a word for you. Sometimes it's a command for the product to carry out. [Visual: a split view — the user sees a smart assistant; underneath, one continuous stream of predicted tokens, some marked "for you", some marked "for the app".]

The tool's result helps with this one answer, but it doesn't retrain the model. Next conversation, the model's weights are exactly the same. [Visual: the model's dials stay still while the context grows.]

## 10. The big picture

Let's put it all together. A tokenizer, trained by counting and merging, cuts text into pieces and gives each one an ID. Each ID picks a row from the embedding table. Transformer blocks let tokens look at each other through Queries, Keys and Values, and refine their meaning layer by layer. At the end, the model scores every possible next token. [Visual: one clean pipeline lights up stage by stage.]

All of those numbers — the embeddings, the Queries, Keys and Values, every weight in every block — were learned the same way: by predicting the next token, measuring the mistake, and adjusting, trillions of times. [Visual: the backward red wave sweeps through the whole pipeline once.]

And whether it's writing a poem, answering a question, or asking an app to check the weather, the model is doing one thing: predicting the next token. [Visual: three outputs — a poem, an answer, a tool call — each ending in the same glowing "?" slot.]

If this helped you see inside a language model, please like the video and subscribe. [Visual: Like / Subscribe, centred.]

One question is left. The model gives every possible next token a score — so how does it actually pick one? And why can the same question get a different answer each time? That's where temperature comes in, and it's our next episode. [Visual: "mat 62%", "sofa 21%", "floor 9%" — a dial labelled TEMPERATURE turns, and the choice flickers between them.]

---

## Visual-production notes (not spoken)

- **Through-line:** the "?" slot at the end of a token row appears in sections 1, 5, 6, 8, 9 and 10, so the next-token idea is always on screen.
- **Continuity with Part 02:** reuse the Part 02 network, dials, red backward wave and loss bar for section 6, so viewers recognise the same training loop.
- **Section 3:** the BPE toy corpus is deliberately tiny. Show the merges in order (p+l, pl+a, pla+y, i+n, in+g) and keep the rule book visible.
- **Section 5:** the percentages (65% "cat", 25% "tired") are illustrative; keep them on screen as an example only.
- **Section 9:** a tool call is shown as model-generated tokens. The exact syntax varies by product; the amber ‹tool call› marker stands for the special tokens a chat format defines (for example, gpt-oss's harmony format).[3][9]

## Sources (not spoken)

Kept from v1 unless noted.
[1]: https://huggingface.co/learn/llm-course/en/chapter6/5 "Hugging Face Course on BPE tokenization"
[2]: https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf "Language Models are Unsupervised Multitask Learners"
[3]: https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf "OpenAI gpt-oss model card (o200k_harmony tokenizer, 201,088 entries; harmony chat format; tool use)"
[4]: https://huggingface.co/openai/gpt-oss-20b/raw/main/config.json "gpt-oss-20b configuration (hidden size 2,880; 24 layers)"
[5]: https://github.com/huggingface/transformers/blob/main/src/transformers/models/gpt_oss/modeling_gpt_oss.py "GPT-OSS implementation in Transformers (Q/K/V projections, rotary positions)"
[6]: https://arxiv.org/html/1706.03762 "Attention Is All You Need"
[7]: https://arxiv.org/html/2005.14165 "Language Models are Few-Shot Learners"
[8]: https://proceedings.neurips.cc/paper_files/paper/2022/hash/b1efde53be364a73914f58805a001731-Abstract.html "Training language models to follow instructions with human feedback"
[9]: https://developers.openai.com/api/docs/guides/function-calling "Function calling"
[11]: https://huggingface.co/docs/tokenizers/python/latest/quicktour.html "Hugging Face Tokenizers quicktour"
[12]: https://ai.stanford.edu/blog/contextual/ "BERT, ELMo, and GPT-2 contextual word representations"
