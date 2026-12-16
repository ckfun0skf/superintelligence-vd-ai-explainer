# Deep Dive 03 — YouTube upload kit

Files in this folder:
- `thumbnail.png`: the 1280×720 cover image. To edit it, change `thumbnail.html`, then run `NODE_PATH=$(npm root -g) node render-thumbnail.cjs`.
- This file: the title, description and tags.

## Title

Recommended:

> How LLMs Actually Work: Tokens, Embeddings & Transformers | Deep Dive 03

Alternatives:
- Inside a Language Model: From Text to the Next Token (Deep Dive 03)
- How AI Language Models Really Work — Tokenizer, Embeddings, Attention, Training

## Description (copy everything inside the block)

```
How does an AI language model actually turn your message into an answer? In this deep dive we open one up, step by step, with animated visuals and no maths background needed.

You'll see:
• why a model only ever does one job: predict the next token
• how a tokenizer cuts text into pieces, and how it is trained with Byte Pair Encoding (BPE)
• how each token becomes a list of numbers (an embedding), and why "bank" can mean two things
• how a Transformer lets tokens look at each other with Query, Key and Value
• how the whole network is trained by measuring its mistakes and nudging every weight
• how a text predictor becomes a helpful assistant
• how an AI app can check the weather when the "next token" is a tool command

Real numbers come from OpenAI's open-weight gpt-oss-20b: a vocabulary of about 201,088 tokens, 2,880 numbers per token and 24 Transformer blocks.

Chapters
0:00 One job: the next token
1:10 The tokenizer: cutting text into pieces
2:19 How a tokenizer is trained (BPE)
5:32 Embeddings: turning a token into a list of numbers
11:57 The Transformer: letting tokens look at each other
16:09 How the whole thing is trained
18:35 Why one model can do so many things
19:52 From text predictor to assistant
20:38 When the next token is a command (tool calls)
22:19 The big picture

Next episode: temperature — how the model picks one token and why the same question can get different answers.

If this helped you see inside a language model, please like the video and subscribe:
https://youtube.com/@super.intelligent.studios

Visuals are simplified illustrations; the map of word meanings and the tiny worked examples are made up to show the idea, not taken from a real model.

#AI #LLM #MachineLearning #Transformers #DeepLearning
```

## Tags

LLM, large language model, how LLMs work, how ChatGPT works, tokenizer, byte pair encoding, BPE, embeddings, word embeddings, transformer, attention, self-attention, query key value, neural network, backpropagation, pretraining, instruction tuning, tool calling, gpt-oss, AI explained, machine learning explained

## Optional links to add before publishing

If the earlier deep dives are already online, add their links under "Chapters":
- Deep Dive 01: How Transformers Work — Self-Attention, Q/K/V & Context
- Deep Dive 02: How Neural Networks Work

Chapter times are each section's start time rounded down, so each chapter begins on its section.
