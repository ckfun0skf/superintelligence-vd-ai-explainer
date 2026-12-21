# Narration for Manus (paste the text block below)

**Voice:** the same voice as the "Build an AI that plays Snake" short: a friendly, confident storyteller. Upbeat, not salesy. English.
**Pace:** about 165–175 words per minute, **total about 2:00–2:10**.
**Pauses:** about 0.3 s between sentences, about 0.6 s at each `//` (a new beat), about 0.8 s at a `…`. Never more than ~1 s.
**Emphasis:** the words in *italics*. Read only the text inside the block; do not read `//` or the asterisks.
**Output:** one WAV file, 44.1 or 48 kHz, no music, no effects, about 0.3 s of silence at the start and end.

```
You want to build a machine that can *think* like a human.
So first, it has to learn our language.
//
But there's a problem. Machines don't understand words. They only understand *numbers*.
So you chop text into small pieces, called tokens, and give each one a number.
Congratulations. You've just built a *tokenizer*.
//
But that number is only a label. It says nothing about what the word *means*.
So you give every token a whole list of numbers, thousands of them, to capture its meaning.
Congratulations. You've just built an *embedding table*.
//
But meaning also depends on the words *around* it. A river bank is not a savings bank.
So you let the tokens look at each other, and work out which ones matter.
Do that again and again, layer after layer.
Congratulations. You've just built a *transformer*.
//
But it still can't *say* anything.
So you add one last layer, that gives every possible next token a *chance*.
Pick one, add it to the end, and go again.
Congratulations. You've just built a *language model*.
//
But all it speaks is *nonsense*, because its numbers are still random.
So you show it real text, hide the next word, and make it guess.
Wrong? Nudge the numbers, just a little.
Now do that with billions of numbers, across *trillions* of words…
and the nonsense slowly turns into language.
Congratulations. You've just built a *large* language model.
//
But ask it a question, and you might not get an *answer*.
It only predicts what comes next. So it might just carry on your question, or even add *more* questions.
So you add special tokens to mark who is speaking, you or the machine, and train it on example conversations.
And every time you send a message, it reads the *whole* chat again, from the very top.
Congratulations. You've just built an *AI assistant*.
//
And underneath it all, it's still just predicting what comes *next*.
So… does it really *think* like a human?
Tell me what you think. And if you want to look inside, watch the full video.
```
