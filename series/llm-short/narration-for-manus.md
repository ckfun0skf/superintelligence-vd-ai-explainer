# Narration for Manus (paste the text block below)

**Voice:** the same voice as the "Build an AI that plays Snake" short: a friendly, confident storyteller. Upbeat, not salesy. English.
**Pace:** about 165–175 words per minute, **total about 2:15–2:30**. Hard limit: under 2:50.
**Pauses:** about 0.3 s between sentences, about 0.6 s at each `//` (a new beat), about 0.8 s at a `…`. Never more than ~1 s.
**Emphasis:** the words in *italics*. Read only the text inside the block; do not read `//` or the asterisks.
**Output:** one WAV file, 44.1 or 48 kHz, no music, no effects, about 0.3 s of silence at the start and end.

```
You want to build a machine that can *think* like a human.
So first, it has to learn our language, and the logic hidden inside it.
//
But there's a problem. Machines don't understand words. They only understand *numbers*.
So you chop every sentence into small pieces, called tokens, and give each piece its own number.
Congratulations. You've just built a *tokenizer*.
//
But one number is only a label. It says nothing about what the word *means*.
To your machine, "cat" and "kitten" are just two unrelated numbers.
So you give every token a whole list of numbers. Thousands of them. Enough room to describe its meaning.
Congratulations. You've just built an *embedding table*.
//
But language isn't a pile of separate words. Meaning lives *between* them.
A river bank is not a savings bank.
So you let every token look back at the others, and pull in the ones that matter.
Do that again and again, layer after layer, and patterns start to appear.
Congratulations. You've just built a *transformer*.
//
But it still can't *say* anything.
So you add one final layer, with one output for every token in the vocabulary.
Now a sentence goes in, and out comes a *chance* for every possible next token.
Pick one, add it to the end, and run it again.
Congratulations. You've just built a *language model*.
//
But all it speaks is *nonsense*, because every number inside it started out random.
So you show it real text, hide the next word, and make it guess.
Wrong? Nudge the numbers, just a little, toward the right answer.
Now do that with billions of numbers, across *trillions* of tokens…
and the nonsense slowly turns into language.
Congratulations. You've just built a *large* language model.
//
But it only continues text. Ask it a question, and it might just write *another* question.
So you add special tokens that mark who is speaking: you, or the machine.
Then you train it on example conversations, until it learns to answer.
And it has no memory of your chat. So with every message, the whole conversation goes back in, from the very top.
Congratulations. You've just built an *AI assistant*.
//
And deep down, it's still doing just one thing: predicting the next token.
So… does it really *think* like a human?
Watch the full video, then tell me what you think.
```
