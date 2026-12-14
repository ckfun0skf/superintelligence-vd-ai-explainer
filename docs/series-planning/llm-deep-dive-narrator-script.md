# How a GPT Learns to Read and Generate Language

**Narration language:** English (US)
**Voice continuity:** Charon, the previously selected narrator; calm, warm, clear, and unhurried.
**Draft status:** Script revised for review; no new narration audio generated.
**Estimated narration duration:** Approximately 21–22 minutes at 140–145 words per minute, based on spoken word count; visual holds add screen time and the final duration should be confirmed after recording.
**Research notes:** Bracketed visual timing cues and citations are not spoken aloud.

## Voice-over

### 1. The central idea

How does a GPT-style model turn a prompt into a reply? One useful way to understand the process is to follow how it builds a response one small piece at a time.

At its core, a GPT-style language model is a neural network—a learned system of connected numerical operations—trained to estimate which token, a unit of text often as large as a word or as small as a word part, could come next based on the pieces before it. It assigns scores to possible next tokens. [Visual hold: show a short prompt and a few possible next-token tiles with simple score bars.]

A decoding method uses those scores to choose one next token. The application adds it to the growing sequence, then the model scores what could come next. [Visual hold: let the chosen token join the prompt before the cycle repeats.][2] [7]

But how does text become something the network can work with, and how do its learned numbers help it choose a useful continuation? Let’s start with how text becomes tokens, then follow those tokens through the model to a reply.

### 2. Before the model: building a tokenizer

Start with this family of words: “play,” “playing,” and “player.” A computer does not automatically know that these words share a useful piece. A tokenizer gives it a consistent way to split text into smaller units and assign each unit an ID.

One common approach is called Byte Pair Encoding, or BPE. The name sounds technical, but the basic idea can be demonstrated with a tiny example.

Imagine a tiny text collection containing “play,” “playing,” “player,” and “played,” with each word appearing once. We first split the text into very small pieces. In a byte-level version, the starting pieces are bytes: small coded units used to represent text. Depending on the writing system, one visible character can use more than one byte. For this simplified picture, we will draw the starting pieces as letters. [Visual hold: distinguish the visible letters in our toy picture from the byte units used by a byte-level tokenizer.]

Now count the neighboring pieces. Put a tally beside each pair. Lowercase “p” next to “l” appears in all four examples. In this toy example, let’s choose that pair first among the pairs tied for the highest count. Merge just those pieces: “p” plus “l” becomes “pl.” Record the rule. [Visual hold: let the merged “pl” pieces settle into place.]

Now count the new neighboring pairs. “Pl” next to “a” appears in all four examples. Choose it next in our illustrated order. Merge those pieces: “pl” plus “a” becomes “pla.” Record this rule too. [Visual hold: show the updated examples and counts.]

Repeat the same count-and-merge steps. To keep this tiny example simple, we are treating each word separately and choosing one pair first when counts tie. After more rounds, “play” could become one token. To illustrate how a tokenizer can reuse learned pieces, imagine its vocabulary also contains common endings such as “ed,” “ing,” and “er.” It could then represent “played,” “playing,” and “player” as “play” plus an ending. [Visual hold: show the base piece “play” joining with a separate ending piece in each example.]

That last split is an illustration, not a result guaranteed by the four-word toy corpus. A real tokenizer might keep one of those whole words as a single token, or split it another way, depending on its text data and merge rules. For the picture, show the merge history branching as pieces join, with a frequency table beside it updating the pair counts. That is the basic loop: count, merge, update, and record.

This is only a tiny demonstration. A practical BPE tokenizer is trained on a much larger corpus, meaning a collected body of text. Depending on the project, that material could include books, web pages, articles, code, or other writing. The builder counts neighboring pieces across the chosen text, merges frequent pairs, and repeats until it reaches its target vocabulary size or stopping rule. The exact training corpus varies, and is not always publicly described. For the GPT-OSS tokenizer, the public specification gives its name and vocabulary size; it does not say that it was trained on “hundreds of millions of books.”[3] [11]

The learned merge rules are then saved. When new text arrives, the tokenizer applies those rules; it does not rebuild its vocabulary for every prompt. This tokenizer-building process is separate from pretraining the neural network. The two processes can use large bodies of text, but they have different jobs.

The vocabulary is the set of token pieces and IDs a tokenizer can use. For BPE, it is not just a dictionary of whole words: it can contain whole words, word pieces, punctuation, and pieces that include spaces. Some tokenizers also define special tokens for message structure; those are distinct from ordinary pieces formed by BPE merges.

For a BPE tokenizer, its designers choose a target vocabulary size or stopping rule. A smaller vocabulary tends to split text into more pieces. A larger one can represent more common chunks directly, while giving the model more token entries to represent and score. There is no single vocabulary size that is best for every model.

Here is one published GPT example. OpenAI’s gpt-oss-20b uses a byte-pair tokenizer called “o200k_harmony,” with 201,088 vocabulary entries. The list includes ordinary text pieces and special tokens for its conversation format, such as markers for message boundaries or tool handoffs. This describes that published model; other GPT models can use different tokenizers.[3]

So the tokenizer learns how to divide text and assign IDs. Later, language-model pretraining adjusts a neural network’s numerical parameters so it can learn to use those IDs to predict text. They are related stages, but they are not the same training job.

### 3. From token IDs to embeddings

Now a question: a token ID is only a label. How can the neural network do calculations with it? Think of the ID as a row number: the model looks up that token’s learned vector, a list of numbers the network can use and learn from. The ID itself is not the word’s meaning, and a larger ID does not mean a larger idea. [Visual hold: show one token ID highlighting its row and the resulting vector.]

There is a useful complication. The same word can have different meanings. “Bank” can mean a financial institution or the side of a river. If the tokenizer represents “bank” with the same token ID in both sentences, the initial lookup gives the same embedding vector. That vector alone has not chosen which meaning is intended. [Visual hold: show both sentences selecting the same starting row.]

As the Transformer processes the surrounding words, the token’s representation is updated using context. The representation of “bank” can therefore be different in “deposit money at the bank” and “sit beside the river bank.” [Visual hold: let the two starting vectors diverge after the contexts are processed.][12]

For gpt-oss-20b, the published configuration has 201,088 vocabulary entries and a hidden width of 2,880. Hidden width is the number of values in each token’s starting vector. Picture a table with one row for each vocabulary entry. If a prompt contains fifty tokens, it begins as fifty vectors in order—not one vector for the whole sentence. [Visual hold: show a short row of token positions becoming aligned vector tiles; the real values are far too numerous to display.][3] [4]

The number 2,880 is the width for each token in this model, not the number of values for the whole prompt. All starting vectors have the same length. The same token ID selects the same starting row wherever it appears, while different IDs select their own rows. The designers choose this width when they design the model; it is not calculated from the vocabulary size and does not grow when the prompt gets longer.

What does each number mean? There is no human-readable label saying “this coordinate means a place” or “that one means past tense.” The network adjusts these values through training because doing so helps it predict text. Meaning is not stored as a neat list of one-coordinate definitions. Instead, the model learns patterns across many values and layers.

If we build a model from scratch, its embedding values and other trainable weights usually begin as small, randomly initialized numbers. At that moment, the embedding table does not contain a dictionary of meanings. It is a starting point for learning.

A model that has already been pretrained is different: its embedding values have already been adjusted many times. When you type a prompt into a finished model, those learned values are used. They do not start over as random numbers for each new conversation.

### 4. Why Attention looks across the sequence

In the last section, we saw that a token’s starting vector can be updated using its context. Attention is one way a Transformer does this. Consider: “The cat was tired, so it slept.” When the model processes “it,” earlier words such as “cat” may provide useful context. [Visual hold: keep the sentence visible and highlight “it” and “cat.”]

Let’s shrink the model to see the steps. Imagine each token starts with five numbers, and this layer has two attention heads. Each head has its own learned Query, Key, and Value transformations. Each transformation takes all five input numbers and produces two numbers. The input is not simply cut in half, and Q, K, and V are not three separate networks; they are learned parts of the same model. [Visual hold: show one five-number token vector branching into three two-number outputs for one head.]

Query, Key, and Value are names for three numerical roles. The Query for “it” is compared with the Keys at positions it can use. Those comparisons create scores: higher scores give a position more influence in the next step. A Value carries the information that may be mixed in. These vectors do not have fixed, human-written labels such as “the subject” or “the place.” [Visual hold: show “it”’s Query comparing against the available Keys, without showing equations.]

For a simple picture, focus on three positions: “cat,” “tired,” and “it” itself. The model compares “it”’s Query with each available Key and gets a score for each one. [Visual hold: show three simple score bars before they change.]

The scores are then turned into weights that add up to 100 percent. Imagine they become 65 percent for “cat,” 25 percent for “tired,” and 10 percent for “it.” These are made-up numbers for our picture, not fixed rules or proof that the model has understood the sentence. [Visual hold: let the three weights settle and remain visible.]

Now those weights mix the corresponding Values. In our illustration, “cat” contributes more because it received the larger weight. The result is an updated two-number representation for “it” from this head. [Visual hold: show the three Value contributions blending into one result.]

The second head makes its own learned projections and performs its own comparison and mixing. It may combine the context differently; no head is guaranteed to have a simple human-readable job. The two results are joined and transformed back to the model’s five-number width in our tiny example. Each token position gets its own updated representation. GPT-style attention can use the current and earlier tokens, but not future ones.[6] [Visual hold: show two distinct head results joining, then returning to one updated token tile.]

Attention is one part of a larger Transformer block. Another part, a feed-forward network, further transforms each token’s representation. A GPT model stacks many such blocks, so later blocks can build on earlier work. The details vary by model; the key idea is that attention mixes information across positions, while other parts of each block transform the representations further.[3] [4] [6] [Visual hold: show attention and feed-forward stages inside one block, then a few blocks stacked.]

Order matters too. In the published gpt-oss-20b model, Rotary Position Embeddings, or RoPE, applies a position-dependent rotation to Q and K before they are compared. This lets the comparison reflect where tokens occur in the sequence. Other models may handle position differently.[3] [5] [Visual hold: swap “cat” and “tired,” move their position markers, and show the comparison changing.]

### 5. What pretraining actually teaches

So how does the network learn which continuation to prefer? During pretraining, it repeatedly tries to predict the next token in examples of text. [Visual hold: show the same model from the previous section, now receiving a training example.]

Take the sentence: “The cat sat on the mat.” This is readable text for our example; an actual tokenizer may split it into pieces that do not match whole words. After the pieces for “The cat sat on the,” the next piece in the training example is the target. [Visual hold: show the prefix, then reveal the target piece.]

The network produces scores for possible next pieces. Training compares those scores with the actual next piece in the example. A number called the loss measures how poorly the model predicted that target. If the model gave the correct next piece little chance, the loss is higher. [Visual hold: compare a few illustrative choices with the correct target, then show a simple mismatch meter.]

The loss alone does not say which number to change. The training process traces a signal back through the network, showing how its learned numbers contributed to the mismatch. An optimization method uses that signal to guide small changes to the embeddings and other model weights. [Visual hold: trace the signal back through a simplified network, then nudge a few abstract weight dials.]

Across many examples, these updates aim to reduce prediction loss on the training data. This is pretraining. The tokenizer’s saved rules and the model’s chosen dimensions stay the same; its learned numerical values change.[3] [6] [7] [Visual hold: repeat the predict, compare, and adjust cycle over a few examples.]

The model is not given a hand-written answer to every possible question. The next piece in each training example supplies a target, and the process can learn from many positions in a sequence at once. A rule called a causal mask prevents each position from using later pieces. [Visual hold: show several positions learning in parallel, with future pieces hidden from each position.]

When the finished model writes a new response, it generates one piece at a time. Each selected piece is added to the context for the next prediction. So training can learn from many positions at once, while generation proceeds one chosen piece at a time.[6] [Visual hold: contrast the parallel training view with a reply growing one token at a time.]

This same prediction task is applied to many kinds of text: questions, explanations, stories, code, instructions, and conversations. That can teach patterns useful for different requests, but it does not guarantee that the model will follow every request.

### 6. From one learning task to many language tasks

A summary, a translation, a comparison, and a travel plan are different tasks for a person, but they can all be written as text. The prompt’s wording steers the model’s next-token predictions toward the kind of continuation wanted. It can use patterns learned during training, though the prompt does not guarantee success. [Visual hold: show one model receiving different short instruction cards, one at a time.]

The network uses its learned parameters while the prompt and conversation provide the current context. “Translate this into French” and “Summarize this in three points” are different instructions, but both arrive as token sequences that guide the same model’s next-token predictions. [Visual hold: switch the instruction while keeping the model itself unchanged.]

You can also include examples in the prompt. Show two short question-and-answer examples, then ask a third question. The model may continue in a similar pattern. [Visual hold: display the two examples first, then reveal the third question and a matching-style answer.]

This is often called in-context learning. It happens at use time: the examples change the current context, not the model’s parameters. Pretraining and instruction tuning are different because they use training data to update parameters. [Visual hold: keep the context examples beside an unchanged model, then contrast with a separate training update.]

Next, let’s look at instruction tuning.[7]

### 7. From text continuation to instruction following

A model trained to continue text is not automatically a reliable assistant. It may continue in a way that sounds plausible but does not follow what the user wanted.

A common next stage is instruction tuning: the already-trained model is trained further on examples that pair an instruction with a response. For example, “Explain photosynthesis to a child” could be paired with a short, simple explanation. [Visual hold: let the instruction-and-answer pair remain on screen.]

Training on many such pairs adjusts the model’s parameters and encourages it to respond in the demonstrated way. Some training pipelines add an optional step: people compare two answers and choose which they prefer. That preference can then guide further training, but it is not part of every pipeline. [Visual hold: show two short answers, a human choice, then a modest model update.]

One published approach used human-written demonstrations, followed by human comparisons and further training. That is one example, not a required recipe for every GPT or every LLM. Instruction tuning can make a model more useful as an assistant, but it cannot guarantee that every answer is true or safe.[8] [Visual hold: show the example training path, clearly labeled as one approach, then transition from training to a finished model ready for use.]

### 8. What happens when a user asks a question

The model has now been trained. Let’s follow one request as the application sends it to the model: “Plan a two-day weekend in Taipei. My budget is NT$8,000, and I love nature.”

First, the application formats the conversation, and the tokenizer turns the text into token IDs. [Visual hold: show the request becoming a sequence of a few token tiles.]

Each ID selects a starting vector. Then the Transformer processes the token representations using their positions and available context, and produces scores for possible next tokens. [Visual hold: show ID tiles highlighting rows, then a simplified model block producing a few candidate score bars.]

A decoding method uses those scores to select one token. The application adds it to the sequence, and the model scores again. Imagine the reply gradually becoming “A nature-first weekend in Taipei.” This phrase is only an illustration: a real reply is built through repeated token choices. [Visual hold: append a few token tiles one at a time, keeping the growing reply readable.]

Different decoding settings can affect which plausible continuation is selected. We will look at temperature in a separate episode. [Visual hold: briefly show two possible next-token choices, then clear the display for the tool example.]

### 9. Tools belong to the application around the model

Suppose the Taipei plan needs today’s weather or current opening hours. Pretraining does not give a model live access to every forecast or map.

An application can make tools available—think of a tool as an external service or function the application can run. Its developers define what each tool does and what information it needs. [Visual hold: show a simple weather-tool icon outside the model, connected through the application.]

The model can produce a tool-call request naming the weather tool, Taipei, and a date. The application—not the model—runs the tool, receives a forecast, and supplies the result back in the conversation. [Visual hold: show the request travel to the application, then the forecast return.]

The model can then use that result in its next response. The returned information becomes part of the current context; it does not retrain the model. [Visual hold: add the forecast to the conversation context while leaving the model’s learned parameters unchanged.]

In short: the model requests; the application runs the tool and returns its result; then the model continues. Which tools and data are available depends on the product and its permissions.[9]

### 10. What changes, and what does not

We have now seen the tokenizer, the trained model, and the application in action. Keep them separate, because each plays a different role. The tokenizer has a vocabulary of token pieces and rules for turning text into IDs. The model has learned numerical parameters, including embeddings and Transformer weights. The conversation supplies temporary context for the current response. [Visual hold: show three distinct, labeled elements—tokenizer, trained model, current conversation.]

During training, pretraining and instruction tuning usually update learned model parameters. They do not normally rebuild the tokenizer’s vocabulary or change the model’s chosen dimensions. In ordinary use, a new prompt changes the context for that response; it does not update the model’s trained parameters. Examples inside a prompt can guide the answer, but they do not themselves train the model. [Visual hold: animate a training update on the model in one beat; then show a new prompt changing only the context in a separate beat.]

Fluent text is not the same as verified truth. A model can produce a plausible continuation that is factually wrong. Missing current information or a suitable tool is one possible reason, but having a tool does not guarantee correctness. [Visual hold: show a plausible-looking answer beside a small “not verified” cue; keep this distinct from the training/context diagram.]

### 11. The big picture

Let’s put those steps together. The tokenizer turns text into token IDs. Each ID selects a starting vector. Transformer blocks update each token’s representation using the context available up to that position. Pretraining teaches the model to predict the next token; instruction tuning can further shape how it responds. The surrounding application can provide tools. [Visual hold: highlight each stage in sequence on one uncluttered end-to-end diagram.]

The same trained network can respond to many kinds of prompts without needing a separate hand-built network for every request. It builds each response one token at a time. [Visual hold: show different prompts entering the same model, then a reply growing piece by piece.]

If this explanation helped make GPT a little clearer, please like the video and subscribe. [Visual hold: let the final image settle before the next question.]

And there is one more question: how do decoding settings such as temperature affect which next token is selected—and when can the same prompt lead to a different answer? That is where temperature comes in. [Visual hold: show a few possible next-token choices, then fade to the next episode cue.]

## Reference notes — not spoken

The BPE demonstration and distinction between tokenizer-training text and language-model pretraining are based on BPE documentation and the published gpt-oss model card; the specific corpus for training o200k_harmony is not stated there.[1] [3] [11] The contextual-representation explanation is supported by research on GPT-2 and other contextual language models.[12] The concrete vocabulary size, tokenizer name, hidden width, head counts, and RoPE details for gpt-oss-20b follow the OpenAI model card and published model configuration.[3] [4] The Q/K/V projections and RoPE application follow the model implementation.[5] The attention calculation and standard Transformer block components follow the original Transformer paper.[6] The in-context learning distinction follows GPT-3.[7] The instruction-tuning example follows InstructGPT.[8] The application-side tool loop follows the official function-calling documentation.[9] The GQA explanation follows the original GQA paper.[10]

[1]: https://huggingface.co/learn/llm-course/en/chapter6/5 "Hugging Face Course on BPE tokenization"
[2]: https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf "Language Models are Unsupervised Multitask Learners"
[3]: https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf "OpenAI gpt-oss model card"
[4]: https://huggingface.co/openai/gpt-oss-20b/raw/main/config.json "OpenAI gpt-oss-20b configuration"
[5]: https://github.com/huggingface/transformers/blob/main/src/transformers/models/gpt_oss/modeling_gpt_oss.py "GPT-OSS implementation in Transformers"
[6]: https://arxiv.org/html/1706.03762 "Attention Is All You Need"
[7]: https://arxiv.org/html/2005.14165 "Language Models are Few-Shot Learners"
[8]: https://proceedings.neurips.cc/paper_files/paper/2022/hash/b1efde53be364a73914f58805a001731-Abstract.html "Training language models to follow instructions with human feedback"
[9]: https://developers.openai.com/api/docs/guides/function-calling "Function calling"
[10]: https://arxiv.org/abs/2305.13245 "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints"
[11]: https://huggingface.co/docs/tokenizers/python/latest/quicktour.html "Hugging Face Tokenizers quicktour"
[12]: https://ai.stanford.edu/blog/contextual/ "BERT, ELMo, and GPT-2 contextual word representations"
