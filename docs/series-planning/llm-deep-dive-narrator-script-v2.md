# Inside a Language Model: Tokens, Embeddings and Transformers

**Version:** v2.1 (rewrite of `llm-deep-dive-narrator-script.md`, which stays unchanged for comparison).
**Narration language:** English (US). **Voice:** Charon, as in Part 02 — calm, warm, clear, unhurried.
**Audience:** viewers with no technical background who have watched (or not) the neural-network episode.
**Goals of this episode:**
1. Tokenizer — how it works, and how it is trained.
2. Embeddings, Transformer blocks and Query/Key/Value — how they work, and how they are trained.
3. A recurring reminder: the model's only job is to predict the next token — and a next token can be a command that asks the product to call a tool.

**Length:** about 3,260 spoken words plus ~98 s of marked holds — roughly 24–25 minutes at 140–145 words per minute.
**Conventions:** `[Visual: …]` cues and `[n]` citations are not spoken. Each idea gets one caveat at most; production notes never appear inside the voice-over.
**Pacing:** clarity first; the film may run longer than Part 02. A cue marked `HOLD ~N s` needs that much silence after the sentence so the animation can finish before the next line starts. Every new idea is shown on screen before (or while) it is named, never after.

---

## 1. One job: the next token

Last time, we saw how a neural network can learn a task: take in numbers, compare its answer with the right one, and slowly adjust its weights. [Visual: the Part 02 network, its dials settling.]

A large language model is a neural network too. And at its heart, it has one job: look at some text, and predict what comes next. [Visual: "The cat sat on the" — a glowing "?" slot at the end.]

Not a whole answer. Just the next small piece. The model gives possible next pieces scores. A decoding method uses those scores to choose one. It is added to the text, and the model predicts again. [Visual — HOLD ~4 s: "mat" drops into the slot; a new "?" appears; the loop repeats three times, faster each time.]

Explanations, poems, code, travel plans: all of it is built this way, one piece at a time. [Visual: four different replies grow piece by piece in parallel.][2]

Keep that idea in mind, because by the end of this video you'll see that even when an AI checks the weather or searches the web, it is still doing exactly this: predicting the next piece.

To see how, we need to answer three questions. What are these "pieces"? How does the network turn them into numbers it can work with? And how does it learn which piece should come next?

## 2. The tokenizer: cutting text into pieces

A neural network can only work with numbers. So before anything else, text has to be cut into pieces, and each piece has to get a number. The tool that does this is called a tokenizer, and each piece is called a token. [Visual: a sentence slides into a machine labeled TOKENIZER; coloured tiles come out, each with a number.]

Why not just use whole words? Because there are far too many of them: names, typos, new slang, other languages, code. A list of every possible word would never be finished. [Visual: a word list scrolls endlessly; "Taipei101", "lol", "def main():" fly past.]

Why not single letters, then? Because then even a short sentence becomes a very long chain, and the model has to work much harder to see which letters belong together. [Visual: the same sentence explodes into dozens of single-letter tiles.]

Tokenizers find a middle ground. Common words stay whole. Rarer words are split into reusable parts. So "playing" might become "play" plus "ing", and a word the tokenizer has never seen can still be built from smaller pieces it knows. [Visual: "playing" → "play" + "ing"; "unbelievably" → "un" + "believ" + "ably".]

Each piece then gets an ID number. That number is just a label — like a ticket number at a counter. Token 412 is not "bigger" or "more important" than token 7. [Visual: tiles flip to show IDs; a "412 > 7?" check is crossed out.]

## 3. How a tokenizer is trained

So where does the list of pieces come from? Nobody writes it by hand. It is learned from text, using a simple counting method. One popular version is called Byte Pair Encoding, or BPE. [Visual: title card "Byte Pair Encoding" built from merging letter tiles.]

Let's train a tiny one. We'll use letters to keep it easy to see; real tokenizers usually work on even smaller units, called bytes, but the idea is the same. Our whole training text is four words: "play", "playing", "player" and "played". We start by splitting everything into single characters. [Visual: the four words as rows of letter tiles.]

Now we count every pair of neighbors. "p" next to "l" appears four times. So does "l" next to "a", and "a" next to "y". Several pairs are tied for the highest count, so for this tiny example, we'll choose "p" next to "l" first. [Visual — HOLD ~3 s: a tally board counts pairs; the tied top pairs glow, then "p l" is selected.]

We merge that neighboring pair into one new piece: "p" plus "l" becomes "pl". We write that down as rule number one. [Visual — HOLD ~3 s: every "p l" snaps into one "pl" tile; "Rule 1: p + l → pl" appears in a rule book.]

Then we count again. Some pairs are still tied, so we choose "pl" plus "a" for this illustration. It becomes "pla". We count again, then merge "pla" plus "y" to make "play". [Visual — HOLD ~3 s: tiles snap together twice more; rules 2 and 3 are added.]

In our tiny example, the counts are now very small. So imagine a bigger training text, full of words like "running", "jumping" and "singing". There, "i" next to "n" is everywhere, and so is "in" next to "g". Those merge too, and "ing" becomes a piece of its own. [Visual — HOLD ~3 s: the corpus expands to "running", "jumping", "singing"; "i n" then "in g" snap together across all of them; "ing" joins the rule book.]

That is the heart of the training method: count neighboring pairs, merge a most-frequent pair, write down the rule, and repeat. Real tokenizers can add steps around it, such as splitting text into chunks before counting; the exact handling varies. But this loop shows the central idea. [Visual: a four-step loop — Count, Merge, Record, Repeat — spins.]

A real tokenizer learns from a large collection of text, which can include books, websites, articles, or code; the exact sources vary and may not be public. It keeps merging until its vocabulary reaches a chosen size. For example, the published tokenizer of OpenAI's gpt-oss models has about two hundred thousand entries. [Visual: the rule book thickens into a library; a counter rolls up to 201,088.][3][11]

That list is the vocabulary. It contains whole words, word parts, punctuation, spaces, and a few special tokens used to mark things like the start of a message — remember those, because they come back later. [Visual: a vocabulary shelf with labeled sections; a few special tokens glow amber.]

Two important details. First, once trained, the rules are frozen and saved. When you type a message, the tokenizer simply applies the rules; it does not learn anything new. Second, training the tokenizer is a separate job from training the neural network. The tokenizer is built first, and then it stays the same. [Visual: the rule book locks; an arrow points from it to a separate, larger "model training" stage.][1]

## 4. Embeddings: turning a token into a list of numbers

Now our sentence is a row of ID numbers. But an ID is only a label. It says nothing about what a word means. To calculate with words, the model needs numbers that capture something about meaning. That list of numbers is called an embedding. [Visual: the ID tiles pause in front of an empty "meaning map".]

Let's build the idea one step at a time. Suppose we describe every word with just one number: a position on a line. We could put "cat" right next to "dog". [Visual — HOLD ~2 s: a horizontal number line; "cat" and "dog" sit side by side.]

But "cat" should also be close to "kitten". And close to "lion". On a single line, there isn't room for all of those at once. Put "kitten" on one side and "lion" on the other, and now "dog" gets pushed away. [Visual — HOLD ~3 s: "kitten" and "lion" squeeze in beside "cat"; "dog" is shoved down the line; a small red ✗.]

Give every word two numbers instead, and the line becomes a map. Now one direction can separate animals from machines, and another can separate small from large. "Cat" can sit near "kitten" in one direction and near "lion" in the other, while "dog" stays close too. [Visual — HOLD ~3 s: the line lifts into a 2-D map; soft arrows mark "small ↔ large" and "animal ↔ machine"; "car" and "truck" sit far off in the machine corner.]

Add a third number, and the map gains depth: even more room for different kinds of closeness. [Visual — HOLD ~3 s: the map tilts into 3-D and slowly rotates; a new axis separates "pet" from "wild".]

Words have many sides to their meaning: living or not, big or small, friendly or dangerous, a thing or an action, about time, about places, formal or casual. Every extra number gives the model one more direction in which to tell words apart. [Visual: more and more faint axes fan out from the centre.]

A real model uses thousands of them. In gpt-oss-20b, every token gets two thousand eight hundred and eighty numbers. We can't draw two thousand eight hundred and eighty directions, but the idea is the same as our little map: words that are used in similar ways tend to end up close together. [Visual — HOLD ~3 s: the fan of axes becomes a dense starburst; a counter reads 2,880.][3][4]

One honest caution: in a real model, none of these directions comes with a label. There is no number that simply means "animal" or "size"; meaning is spread across many numbers at once, in ways people are still studying. We added those names only to make the picture easier to read. [Visual: the axis labels dissolve, leaving blank axes.]

So who decides how many numbers each token gets? The people who design the model. It's a choice made before training even starts, and it's called the model's width. [Visual: an engineer's dial labeled WIDTH.]

A wider model can store more about every token, but every extra number costs memory and computing power, and it costs it again in every layer of the model. So designers pick a width that matches the size of the whole model. GPT-2's smallest version used seven hundred and sixty-eight numbers per token. gpt-oss-20b uses two thousand eight hundred and eighty. Very large models use more than ten thousand. [Visual — HOLD ~3 s: the WIDTH dial turns from 768 to 2,880 to 12,288; beside it, a "compute cost" bar grows much faster.][4]

The width doesn't grow when your prompt gets longer, and it doesn't depend on how many tokens are in the vocabulary. A fifty-token prompt simply becomes fifty lists, each the same length. [Visual: a prompt grows from 5 to 50 tiles; each tile's vector stays exactly the same width.]

All of these lists are stored in one big table, with one row for every token in the vocabulary. The token's ID simply says which row to read. [Visual — HOLD ~2 s: ID 412 highlights row 412 in a tall table; 2,880 numbers stream out as a bar code.]

And how does each row get its numbers? At the very start of training, it doesn't have meaningful ones. Every row is filled with small random numbers. On our map, "cat" is just as far from "dog" as it is from "carburetor". [Visual — HOLD ~3 s: tokens scattered randomly over the map; "cat", "dog" and "carburetor" highlighted at random distances.]

Then training begins. Take "bank". It keeps appearing near "money", "loan" and "account", and also near "river", "fish" and "shore". Each time the model makes a prediction in one of those sentences, its row gets a tiny adjustment. It can look as if the surrounding words are pulling on it. [Visual — HOLD ~4 s: the "bank" point; thin threads from "money", "loan", "account" pull one way, threads from "river", "fish", "shore" pull another; it jitters and slowly settles.]

But nothing is really pulling. It's the same backpropagation we saw in the last episode: each prediction mistake sends a tiny correction back through the model, all the way into these rows, in whatever direction reduces the mistake. We'll watch it happen in a moment. [Visual — HOLD ~3 s: the pulling threads turn into the red backward-correction pulses from Part 02, flowing into the "bank" row; a few of its numbers tick up and down.]

That's why people say an embedding is learned from context. As one linguist put it: "You shall know a word by the company it keeps." After training, tokens used in similar contexts can develop related patterns in their vectors: "cat" and "dog", for example, may share some useful patterns. This map is only an illustration; a model's vector space is not a tidy chart of word meanings. Nobody labels its coordinates. The model adjusts its vectors because doing so can help it predict text. [Visual — HOLD ~4 s: the random scatter shifts into loose, overlapping groups — animals, weekdays, cities — with no labeled axes.][12]

But look at where "bank" ended up. It was adjusted by money sentences and by river sentences. So its row is one shared starting point that carries traces of both uses. It isn't a neat halfway point; it's simply whatever single row worked best across all those sentences. [Visual — HOLD ~3 s: "bank" sits in a spot with faint links to both the money cluster and the river cluster, not on a straight line between them.]

And there is only one row for "bank". Whether you write "the river bank" or "money in the bank", the table hands over exactly the same starting numbers. It can't pick a meaning, because at this step the model hasn't looked at the rest of the sentence yet. [Visual — HOLD ~3 s: two sentences, side by side, both reach into the table and pull out the identical "bank" row.]

The next part, the Transformer, uses the surrounding words to update each token's starting representation. These context-dependent representations can differ when the same token appears in different sentences. [Visual — HOLD ~3 s: the two identical "bank" vectors enter their sentence contexts and diverge, one responding to the river words, the other to the money words.]

So, in short: the embedding table gives every token one learned starting point, adjusted through training examples in which it appears. The Transformer then uses context to produce a representation for that token in this particular sentence. [Visual: a two-step caption-free diagram — TABLE (one row) → TRANSFORMER (many context versions).]

## 5. The Transformer: letting tokens look at each other

A Transformer is the main body of the model. It takes the row of token vectors and updates each one, using the other tokens in the sentence. [Visual: the token vectors enter a tall stack of identical blocks.]

The key step inside it is called attention. Take the sentence: "The cat was tired, so it slept." When the model updates the word "it", it would help to look back at "cat". Attention lets each token decide which other tokens to look at, and how much. [Visual: "it" sends out beams; the beam to "cat" is the brightest.]

To do this, each token's vector is turned into three new vectors, by three learned sets of weights. They are called the Query, the Key, and the Value. [Visual: one token vector splits into three coloured vectors: Q, K, V.]

Think of it, loosely, like a library. The Query is what this token is looking for. The Key is what each token offers — like the label on a book's spine. The Value is the information it can pass along. [Visual — HOLD ~4 s: "it" holds up a Query card; every other token shows a Key label; Values sit behind them like book pages.]

But that's only an analogy. Nobody writes a question, a label or a page. Let's shrink the model to see what really happens. Imagine each token has just five numbers, and the model has two attention heads. [Visual — HOLD ~2 s: the library cards fade; one token becomes a column of five numbers; two lanes labeled "head 1" and "head 2".]

In each head, the five numbers are multiplied by three small grids of learned weights. Out come three short lists of two numbers each: that's the Query, the Key and the Value. The second head does the same with its own grids, and gets different numbers. [Visual — HOLD ~5 s: the five numbers flow through three weight grids into Q (2 numbers), K (2 numbers), V (2 numbers) for head 1; head 2 repeats with different grids and different results.]

So Query, Key and Value are just lists of numbers, made from the token by learned multiplication. What they come to "mean" is whatever training shapes them into. [Visual: the three short lists glow as plain numbers, with no words attached.]

The model compares the Query of "it" with the Key of every token so far, by multiplying their numbers together and adding them up, and gets a score for each. Higher scores mean a better match. [Visual — HOLD ~3 s: score bars rise above "The", "cat", "was", "tired" — "cat" tallest.]

Those scores are turned into percentages that add up to one hundred. Here, imagine sixty-five percent for "cat", twenty-five for "tired", and smaller amounts for the rest. [Visual: the bars convert into a pie that sums to 100%.]

Then the Values are blended using those percentages. The result is a new vector for "it" that now carries some information from "cat". That can help the model keep track of what "it" refers to. Real attention patterns are rarely this tidy, but this is the basic move. [Visual — HOLD ~4 s: Values flow into "it" in proportion to the pie; "it" changes colour toward "cat".][6]

A real model does this with many heads in parallel, just like our two. Each of these "attention heads" has its own Query, Key and Value weights, so different heads can pick up different kinds of relationships. In our tiny example, each head returns two numbers. The two results join into four numbers, then a learned output transformation maps them back to five. Their combined result updates the token's representation. [Visual: two 2-number head outputs join into a 4-number list, then pass through an output grid and return to a 5-number token vector.]

Two more details. Each token only looks at itself and the tokens before it — never ahead. That matters, because the model is trying to predict what comes next, and peeking at the answer would be cheating. And the model is also told each token's position, so "dog bites man" and "man bites dog" are not treated as the same thing. [Visual: future tokens are greyed out behind a curtain; position markers 1, 2, 3 attach to the tokens, then swap.][5][6]

After attention, each token passes through a small neural network of its own — exactly the kind of layer we met in the last episode. Attention mixes information between tokens; this step processes each token further. Together they make one Transformer block. [Visual: inside one block — an "attention" stage, then a "feed-forward" stage of familiar neurons.]

Then the blocks are stacked — gpt-oss-20b has twenty-four of them. Each block refines the vectors a little more. This is where the two copies of "bank" we met a moment ago drift apart, block by block, until one clearly means a riverside and the other a place for money. [Visual: the two "bank" vectors start identical at the bottom and drift apart block by block.][3][4]

Finally, the vector at the last position is compared against every token in the vocabulary, producing a score for each one. Those scores are the model's prediction for the next token. [Visual: the last vector shines onto the vocabulary shelf; "mat 62%", "sofa 21%", "floor 9%" light up.]

## 6. How the whole thing is trained

So far, we've described what happens when the model runs. But who decided the embedding numbers, or the Query, Key and Value weights? No one did. They are all learned, at the same time, from one simple exercise: predict the next token. [Visual: every learnable part — embedding table, Q/K/V weights, feed-forward layers — glows with dials.]

Take a sentence from the training text: "The cat sat on the mat." Hide the last word. The model reads "The cat sat on the" and predicts. Early in training, it might give "mat" only a tiny chance. [Visual: the prediction bars show "mat" at 2%; the true answer "mat" waits in a target slot.]

Just like in the last episode, the training system measures the mismatch — the loss — and sends a correction backward through the network. But this time the correction travels through everything: the final scores, every Transformer block, every Query, Key and Value weight, and all the way back to the embedding rows of the words in the sentence. [Visual — HOLD ~5 s: a red wave flows backward from the output, down through the stack of blocks, into Q/K/V, and into the embedding table, where a few rows light up.]

In practice, the model learns from a whole batch of sentences at once, and the weights are nudged a tiny amount in the direction that reduces the total mistake across that batch — including making "mat" a bit more likely here. [Visual: thousands of dials turn very slightly; "mat" rises from 2% to 3% alongside other examples in the batch.][6]

Here is the remarkable part. Nobody tells a Query to look for the subject of a sentence, or a Key to advertise "I am a noun". If a certain way of looking at earlier tokens helps predict the next word, the gradients gradually push the weights toward it. Useful patterns emerge because they reduce the loss. [Visual — HOLD ~4 s: the attention beams for "it", random at first, sharpen over training until they point at "cat".]

And the training text supplies its own answers. Every position in every sentence is a small exercise: given everything before, what comes next? So one sentence holds many lessons, and the model can practice on all of them at the same time. [Visual: "The cat sat on the mat" lights up as five separate prediction exercises, each with its future hidden.][6]

Now multiply that by enormous collections of text, which may include books, articles, websites, or code. Some publicly documented large models have been trained on trillions of tokens. The model makes predictions across its training data, and its weights are adjusted again and again, batch after batch. This stage is called pretraining. [Visual: the single sentence zooms out into an ocean of text; a counter of updates spins.][3][7][13]

Notice what changes and what doesn't. During pretraining, the embedding table and the Transformer's weights change. The tokenizer's rules do not; they were fixed before training began. [Visual: the tokenizer rule book stays locked while the model's dials move.]

## 7. Why one model can do so many things

Why would predicting the next word teach a model to summarize, translate, or explain? Because to predict text well, it helps to pick up the patterns inside it. To predict the end of a recipe, it helps to know how recipes work. To predict the next line of a proof, it helps to follow the logic. [Visual: three text snippets — a recipe, a translation, a short proof — each with its next token being predicted.]

That's why the same trained network can answer "Translate this into French" and "Summarize this in three points". Different words in the prompt steer the same prediction machine toward different kinds of continuation. [Visual: one model; the instruction card swaps; the continuation changes.][7]

You can even teach it a new pattern inside the prompt. Write "sea otter becomes loutre de mer, cheese becomes fromage", then "peppermint becomes", and the model will likely continue in French. But it hasn't been retrained. The examples only change the text it is reading right now. Its weights stay exactly the same, and in a new conversation, those examples are gone. [Visual — HOLD ~4 s: example lines sit in the context window; the model's dials stay frozen; a new chat opens with an empty context.][7]

This is also its limit. The model produces what is likely, given the patterns it learned. Likely is not the same as true. A smooth, confident sentence can still be wrong. [Visual: a fluent answer with one highlighted wrong fact and a "not verified" tag.]

## 8. From text predictor to assistant

A pretrained model is good at continuing text, but it isn't yet a helpful assistant. Ask it a question and it might just continue with more questions. [Visual: "What is photosynthesis?" continued by "What is respiration? What is…"]

So it is trained further, on examples of conversations: a request, followed by a good response. This is called instruction tuning. Often, people also compare two answers and pick the better one, and that preference guides more training. [Visual: instruction–response pairs feed in; two answers side by side, a human picks one; the dials nudge.][8]

But notice: the job still hasn't changed. The conversation is turned into tokens — including those special tokens that mark where the user's message ends and the assistant's reply begins. And the model still does one thing: predict the next token. [Visual: a chat transcript dissolves into tokens with amber markers like ‹user›, ‹assistant›; the "?" slot sits after ‹assistant›.]

## 9. When the next token is a command

Now for the surprising part. Suppose you ask: "Plan a day in Taipei. Will it rain tomorrow?" On its own, the model has no live access to weather data or the internet. Its training may not include current conditions. [Visual: the Taipei request; a cloud icon with a "?".]

But the AI product around the model can give it tools — a weather service, a search engine, a calendar. The product describes these tools to the model, in text, as part of the conversation. [Visual: tool cards appear in the context: "weather(city, date)", "search(query)".]

So the model does what it always does: it predicts the next token. Only this time, the next tokens it produces form a structured request to use the weather tool, with Taipei and tomorrow as its inputs. [Visual — HOLD ~4 s: tokens appear one by one: ‹tool call› weather ( city: "Taipei", date: "tomorrow" ).][3][9]

The model itself never runs anything. The application watches the tokens, spots the tool-call marker, and runs the real weather service. [Visual: the application catches the command and sends it to an external weather server.]

The forecast comes back, and the application adds it to the conversation, as more tokens. [Visual: "Rain likely after 3 pm" flows back into the context as token tiles.]

And then — once again — the model predicts the next token. Now it can write: "Rain is likely in the afternoon, so let's plan the hike for the morning." [Visual: the reply grows token by token, using the forecast.]

From the outside, it looks as if the AI went and checked the weather. On the inside, it was the same single skill all along: predicting the next token. Sometimes that token is a word for you. Sometimes it's a command for the product to carry out. [Visual — HOLD ~5 s: a split view — the user sees a smart assistant; underneath, one continuous stream of predicted tokens, some marked "for you", some marked "for the app".]

The tool's result helps with this one answer, but it doesn't retrain the model. Next conversation, the model's weights are exactly the same. [Visual: the model's dials stay still while the context grows.]

## 10. The big picture

Let's put it all together. A tokenizer, trained by counting and merging, cuts text into pieces and gives each one an ID. Each ID picks a row from the embedding table. Transformer blocks let tokens look at each other through Queries, Keys and Values, and refine their meaning layer by layer. At the end, the model scores every possible next token. [Visual: one clean pipeline lights up stage by stage.]

All of those numbers — the embeddings, the Queries, Keys and Values, every weight in every block — were learned the same way: by predicting the next token, measuring the mistake, and adjusting, over and over again. [Visual: the backward red wave sweeps through the whole pipeline once.]

And whether it's writing a poem, answering a question, or asking an app to check the weather, the model is doing one thing: predicting the next token. [Visual: three outputs — a poem, an answer, a tool call — each ending in the same glowing "?" slot.]

If this helped you see inside a language model, please like the video and subscribe. [Visual: Like / Subscribe, centred.]

One question is left. The model gives every possible next token a score — so how does it actually pick one? And why can the same question get a different answer each time? That's where temperature comes in, and it's our next episode. [Visual: "mat 62%", "sofa 21%", "floor 9%" — a dial labeled TEMPERATURE turns, and the choice flickers between them.]

---

## Pronunciation guide for narration (not spoken)

Give these to the voice generator so it reads them as intended:

| Written | Say |
|---|---|
| gpt-oss / gpt-oss-20b | "G-P-T O-S-S" / "G-P-T O-S-S twenty-B" |
| GPT-2 | "G-P-T two" |
| BPE | "B-P-E" |
| "p", "l", "a", "y" (single letters) | the letter names: "pee", "el", "ay", "why" |
| "pl", "pla" | spell them: "P-L", "P-L-A" |
| "ing" | "ing" (as in "sing") |
| Query, Key, Value | normal words, slight emphasis the first time |
| 2,880 / 768 | already written out in words in the script |

## Visual-production notes (not spoken)

- **Through-line:** the "?" slot at the end of a token row appears in sections 1, 5, 6, 8, 9 and 10, so the next-token idea is always on screen.
- **Continuity with Part 02:** reuse the Part 02 network, dials, red backward wave and loss bar for section 6, so viewers recognise the same training loop.
- **Section 3:** the BPE toy corpus is deliberately tiny and letter-based for clarity; real tokenizers such as o200k_harmony work on bytes with pre-splitting rules. Show the merges in order (p+l, pl+a, pla+y, i+n, in+g) and keep the rule book visible.
- **Section 5:** the five-number, two-head example uses illustrative values; real gpt-oss-20b heads work on 2,880-number vectors. Keep the weight grids visibly different between the two heads.
- **Section 5:** the percentages (65% "cat", 25% "tired") are illustrative; keep them on screen as an example only.
- **Section 9:** a tool call is shown as model-generated tokens. The exact syntax varies by product; the amber ‹tool call› marker stands for the special tokens a chat format defines (for example, gpt-oss's harmony format).[3][9]

## Sources (not spoken)

Kept from v1 unless noted.
[1]: https://huggingface.co/learn/llm-course/en/chapter6/5 "Hugging Face Course on BPE tokenization"
[2]: https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf "Language Models are Unsupervised Multitask Learners"
[3]: https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf "OpenAI gpt-oss model card (o200k_harmony tokenizer, 201,088 entries; harmony chat format; tool use; text-only dataset with trillions of tokens)"
[4]: https://huggingface.co/openai/gpt-oss-20b/raw/main/config.json "gpt-oss-20b configuration (hidden size 2,880; 24 layers)"
[5]: https://github.com/huggingface/transformers/blob/main/src/transformers/models/gpt_oss/modeling_gpt_oss.py "GPT-OSS implementation in Transformers (Q/K/V projections, rotary positions)"
[6]: https://arxiv.org/html/1706.03762 "Attention Is All You Need"
[7]: https://arxiv.org/html/2005.14165 "Language Models are Few-Shot Learners"
[8]: https://proceedings.neurips.cc/paper_files/paper/2022/hash/b1efde53be364a73914f58805a001731-Abstract.html "Training language models to follow instructions with human feedback"
[9]: https://developers.openai.com/api/docs/guides/function-calling "Function calling"
[11]: https://huggingface.co/docs/tokenizers/python/latest/quicktour.html "Hugging Face Tokenizers quicktour"
[12]: https://ai.stanford.edu/blog/contextual/ "BERT, ELMo, and GPT-2 contextual word representations"
[13]: https://arxiv.org/abs/2407.21783 "The Llama 3 Herd of Models (pretrained on about 15 trillion tokens)"
