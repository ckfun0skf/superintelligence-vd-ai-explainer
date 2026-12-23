# Why AI Forgets: The Context Window and Memory

**Version:** v7 (v6 after Manus's technical review: memory is switched off in the opening example, the model gives scores and the software picks the token, and tighter wording on attention, the KV cache, similarity and product settings. v6 was v5 with a corrected opening: the allergy is lost because of the new chat, not because a day has passed; section 11 now says so. v5 was v4 plus the user's idea of the model as a stateless formula, y = w × x, with the app feeding each answer back in, in sections 7 and 11; self-reviewed as a non-technical viewer and as a technical reviewer; reviewed once by Manus).
**Episode:** Deep Dive 05. Plan: [05-context-window-and-memory-plan.md](./05-context-window-and-memory-plan.md).
**Narration language:** English (US). **Voice:** Charon, as in Deep Dives 02 to 04: calm, warm, clear, unhurried.
**Audience:** viewers with no technical or mathematical background. Standalone: no earlier episode is required.
**Goals of this episode:**
1. The context window: the model can only use the text that is in front of it right now, and that space is limited.
2. How a chat seems to remember: the conversation is laid in front of the model again every turn. What happens when it no longer fits, and why more is not always better.
3. How a new chat can still know you: memory features and document search both work by putting the right text back in front of the model.

**One picture for everything:** a brilliant expert who forgets everything after each answer, and can only use what is on the desk. Expert = the model. Scratch paper = reasoning ("thinking"). Desk = the context window. Helper = the app and the systems around the model. Notebook = memory features. Library = document search.
**Refrain:** "Is it on the desk?"
**The thread:** one amber note, "Mia · no peanuts", is followed through the whole film.
**Depth rule:** each main idea has one "closer look" with the real mechanism or a real number. The picture comes first, then the mechanism, then its proper name. A viewer who misses a closer look can still follow the story. Two short formulas appear on screen (sections 7 and 10), both spoken in plain words.

**Length:** see the plan; about 20 minutes including pauses and holds.
**Conventions:** `[Visual: …]` cues and `[n]` citations are not spoken. A cue marked `HOLD ~N s` needs a real silence after the sentence so the animation can finish (the audio build turns it into 1.6–2.6 s). Numbers are written as words so that the voice and the alignment tool read the same text. The chats, answers, attention percentages, odds and similarity scores are invented examples; other numbers have sources.

---

## 1. The peanut mystery

You're planning a birthday dinner, and an AI chatbot is helping. The first thing you tell it is this: "It's for my friend Mia. She's allergic to peanuts." [Visual: a clean, unbranded chat window; the message types itself; the words "Mia" and "peanuts" lift off and fold into a small glowing amber note, which settles back into the message.]

You chat about the guests, the music, the flowers. Ten messages later, you ask: "So what should we have for dessert?" And it says: "Mango pudding. No peanuts, so it should be fine for Mia." [Visual: the chat races upward; the amber note rides up and out of view; on the answer, a thread of amber light shoots down from far above and lights the word "Mia".]

Nice. It remembered. [Visual: the mango pudding lands on a party plate with a happy wobble; the plate glows green.]

Now you open a brand-new chat, with the app's memory feature switched off, and ask again. "What should we have for dessert at Mia's birthday dinner?" This time, it says: "How about peanut ice cream rolls?" [Visual — HOLD ~3 s: a small memory switch clicks to off; the old chat slides away and an empty one slides in; the amber thread searches upward, finds nothing and goes out; a peanut ice cream roll drops onto the plate and the plate turns red.]

Same AI. Same Mia. So what happened to the peanut allergy? To solve this, we need to go behind the screen. [Visual: the camera pushes through the glass of the chat window and out the other side, into a dark, quiet room with one lamp.]

## 2. The expert at the desk

Picture an expert, sitting at a desk. This expert is brilliant. They've read more than any person ever could. They can cook, translate, write poems, and explain the moon. [Visual: the lamp warms up and reveals a faceless, softly glowing figure at a bare desk; behind it, shelves of books rise out of the dark, higher and higher, until they vanish.]

But this expert has one strange problem. After every single answer, they forget the whole conversation. Everything they once studied is still there. But you? Your question? Gone. [Visual — HOLD ~3 s: the figure hands over an answer; a soft wave passes through it and the desk is swept clean; the shelves behind do not move at all; the figure looks up as if for the first time.]

So how can they help you? There's one rule. When it comes to you, whatever is on the desk, they can read and use. Whatever isn't on the desk doesn't exist for them. [Visual: a sheet lands under the lamp and the figure lights up with its colour; the sheet is pulled into the dark and the colour drains away; again, faster: on, off.]

That's surprisingly close to how an AI chatbot works. The expert is the AI model. And the desk has a name. It's called the context window. It means all the text the model can see right now. [Visual — HOLD ~3 s: the edge of the desk lights up as a glowing frame, and "CONTEXT WINDOW" is carved along it by a moving point of light.][1]

There's no little person inside, of course. It's just a picture. But keep that desk in mind, because it's going to explain almost everything. [Visual: the figure turns see-through for a moment and we glimpse a machine of tiny lights in its shape; then the lamp-lit figure returns.]

## 3. What's on the desk?

So let's look at what's on it. You'd expect your message to be there. But it isn't alone. [Visual: the camera rises over the desk and looks straight down; one small sheet, your message, lies in the middle.]

At the top is a page you usually don't see. It comes from the company that made the app. It says things like: be helpful, be polite, and here is today's date. [Visual: a hand of light, the helper, slides a sheet in from the dark side of the desk; a calendar page flips on it and stops at today.][2]

Next comes your conversation so far. Everything you said, and everything it answered. Then any files you added, or pages it found on the web. And at the bottom, your newest question. [Visual: sheets land in a rhythm, one after another; a chat strip unrolls, a thick document thumps down, web pages flutter in; the last small sheet lands with a bright tap.]

That's it. For you, for Mia, and for this party, that desk is the model's whole world. [Visual — HOLD ~3 s: the camera pulls straight up until the desk is a tiny island of light in a huge dark floor; the amber note is one warm dot on it.]

## 4. One small piece at a time

The desk is ready. So how does the model write its answer? Not all at once. It writes one small piece at a time. [Visual: a blank answer sheet slides under the lamp; the figure sets down one glowing tile, pauses, then sets down one more.]

Those pieces are called tokens. Often, a token is a whole word. Sometimes, it's only part of one. Everything on the desk is cut into tokens. And each token is turned into numbers, because numbers are what a computer works with. [Visual: a line of light sweeps the desk and snips every sheet into small coloured tiles; "birthday" stays whole and "unforgettable" snaps into pieces; the tiles flip over one by one and shimmer with tiny digits.]

Then all those numbers flow through the model's huge network, layer after layer. One well-known open model has twenty-four of these layers, and bigger ones have more. And at the far end, every possible next token gets a score. Then the software picks one of them. That's the next token. [Visual — HOLD ~4 s: the figure turns to glass and we see the machine inside; the river of tiles rushes up through layer upon layer of lights, the layers flash in turn, and a fan of bars, one for each possible token, sprays out at the top; a separate hand of light picks one bar, and it becomes a bright tile.][19]

That token goes on the desk too. Then the model runs again, to find the next one. And again. And again. A long answer can take thousands of these runs. [Visual — HOLD ~3 s: tile, flash, tile, flash; the rhythm speeds up until the layers flicker like a film projector and the answer pours down the sheet.][1]

Now, some apps show you that the AI is "thinking". What's going on there? Picture some scratch paper. Before the real answer, the model writes notes to itself. It breaks the problem up, tries something, and checks it. What you see on your screen is often just a summary. [Visual: a rough sheet slides in beside the answer sheet; quick scribbles, a crossed-out line, an arrow, a tick; on the phone, all of it shrinks to one tidy line.][17][18]

It's the same process: one token, then the next. But now those notes are on the desk, so the answer can build on them. [Visual: threads of light run from the scribbles into the answer sheet, and the answer grows along them.][18]

Some apps even let you choose how hard it should think: low, medium, high, or even more. That usually isn't a smarter expert. It's the same expert, with more scratch paper. In one example published by Anthropic, the same question took about fifteen tokens of thinking on the lowest setting, and thousands on the highest. It can really help with a hard problem. But it takes longer, and for an easy question, you may not notice any difference. [Visual — HOLD ~3 s: a dial clicks upward one step at a time; the figure and its bookshelves stay the same, while the pile of scratch paper beside it jumps from one sheet to a small tower.][17][18][20]

## 5. How one word finds another

Let's zoom in on a single one of those runs. The question at the bottom of the desk is about dessert. The word that matters, "peanuts", is far above it. How does one reach the other? [Visual: the camera dives into the glass machine and time slows almost to a stop; the question glows at the bottom, the amber note glows far above, and between them is a long, dark column of tiles.]

Remember, every token has been turned into numbers. Not one number, but a long list. In one well-known open model, it's two thousand eight hundred and eighty numbers for every single token. That list is called an embedding. It works like a position on a map of meaning, where words used in similar ways end up near each other. [Visual — HOLD ~3 s: the tile "peanuts" opens and a barcode of 2,880 thin lines streams out of it; the barcode folds into one point of light on a starry map; "almonds" lands beside it, "candles" far away.][19]

Now the newest token looks back over the whole desk, and gives every earlier token a score. How useful are you to me, right now? Then the scores are turned into percentages. In our made-up example, "peanuts" gets forty percent, "allergic" gets thirty, and "dessert" gets twenty. Everything else shares the last ten. In a real model, many of these patterns run side by side, and they're rarely this neat. [Visual — HOLD ~4 s: threads shoot upward from the newest tile to every tile above; most stay hair-thin, three swell into bright cables of matching thickness; the figures 40, 30, 20 and 10 count up beside them.][11]

And then it takes in information from each of them, in just those amounts. This step is called attention. It happens again and again, in every layer. And it's the heart of the Transformer, the design behind most of today's chatbots. [Visual: colour flows down the cables like liquid, more through the thick ones, and the newest tile fills up mostly with amber; the camera rises, and the same thing is happening on every layer of the tower.][11]

So what does that do to the answer? Say the reply has started with "How about some". With the allergy on the desk, "mango" might get a sixty percent chance of coming next, and "peanut" less than one. Now take away that one line about Mia, and change nothing else. And "peanut" might jump to twenty-five. Same model. Same question. One line on the desk changed the odds. [Visual — HOLD ~4 s: two bars, "mango" tall and "peanut" almost flat; the amber note is lifted off the desk, its cables snap one by one, and the bars slide to their new heights as the "peanut" bar shoots up.]

That's why the desk matters so much. Attention can reach across thousands of words. But it can't reach a word that isn't there. [Visual: a thread stretches over a vast field of tiles and lights one up on the horizon; then another thread shoots past the edge of the desk into the dark, finds nothing, and fades.]

## 6. The trick behind the memory

But wait. If the expert forgets everything after each answer, how did the AI know about Mia, ten messages later? [Visual: the dessert question lands on an empty desk; the figure looks at it, then up at us.]

Here's the trick. Every time you press send, a helper puts the whole conversation back on the desk. The helper is the app, and the computers behind it. And the expert reads it all again, from the very first line. [Visual — HOLD ~4 s: the helper's hands sweep in and deal the sheets back down in order, faster and faster, amber note first; the lamp's beam runs over every line from the top.][3]

You send your second message, and the model reads the first one again. You send your third, and it reads the first two again. By your fiftieth message, the model has been given that first line about Mia fifty times. [Visual — HOLD ~4 s: every turn leaves a stack of paper behind it, each taller than the last; the stacks become a giant staircase climbing into the distance, and in every single step the same amber line glows at the bottom.]

And it adds up. Say each message and its answer take two hundred tokens. After fifty rounds, your chat is only ten thousand tokens long. But everything that was put on the desk along the way comes to almost two hundred and fifty thousand. [Visual — HOLD ~4 s: the camera races up the staircase; one counter stops at 10,000 while the other keeps spinning to 247,500; the finished chat is one thin column beside a mountain of paper.]

To you, it feels like one long, flowing conversation. To the model, every message is the first time you've met. It isn't remembering. It's rereading. [Visual: split view; on the left, a smooth chat on a phone; on the right, the figure blinks awake, reads, answers, goes blank, blinks awake, reads.]

## 7. The formula with no memory

Here's that whole idea as one tiny formula. Y equals W times X. X is what goes in: everything on the desk. Y is what comes out. And W stands for the weights: the numbers the model learned in training. [Visual — HOLD ~3 s: the desk folds down into a glowing X, the bookshelves fold into a solid W, and a Y lights up on the far side; "y = w × x" hangs in the dark like a small machine.]

Say W is three. Put in two, and you get six. Put in five, and you get fifteen. Then put in two again, and it's six again. It doesn't know that you were here before. Engineers have a word for that: stateless. It keeps nothing from one use to the next. [Visual: number balls drop into the machine and results roll out: 2 gives 6, 5 gives 15, 2 gives 6; after each one, the machine goes dark and its inside is empty; the 3 on its side never moves.]

A real model has billions of weights, and a far more complicated formula. And its Y is really a set of scores, one for every possible next token. But while you chat, it works the same way. W stays fixed. Only X changes. [Visual: the camera pulls back and the little machine turns out to be one cell in a vast wall of them; every W is locked, while light of changing colours streams through.]

So where does the memory come from? The app. It takes your message, adds the model's answer, adds your next message, and makes all of that the new X. The last answer becomes part of the next X. So the model has no memory. The app builds one around it. [Visual — HOLD ~4 s: a Y rolls out, swings around the outside of the machine on a curved track, joins the old X and a new small tile, and drops back in as a bigger X; the loop runs again and again, and the X grows while the machine stays the same size.][3]

Does it have to work through every old page from zero? Not always. For every token it has read, each layer has worked out two lists of numbers. One helps other tokens find it. The other carries what it passes on. Engineers call them the key and the value. Keep those for a while, and the same work doesn't have to be done twice. That's called a KV cache. It saves work. It doesn't change what the model has learned. Still, those pages have to be on the desk, and they take up space. [Visual — HOLD ~2 s: on every layer, each old tile prints two short strips of numbers, which click into a wall of drawers; the lower steps of the staircase freeze like ice and flash by in an instant, only the newest one takes time; the height stays the same; then the amber line lights in every step at once.][4][21]

And W really does stay fixed. Your chat doesn't rewrite what the model has learned. A company might use some chats to train a future model, depending on your settings. But that happens later, somewhere else. It isn't how this chat remembers. [Visual: the towering bookshelves stay perfectly still while sheets fly on and off the desk; far away, through a window, another building is slowly under construction.][5]

## 8. How big is the desk?

Now, every desk has edges. So how much fits? [Visual: the glowing frame around the desk pulses; a sheet slides to the edge and tips, half over the side.]

The space is counted in those same small pieces: tokens. In English, a hundred tokens is about seventy-five words. [Visual: coloured tiles jump off the answer sheet and click down along the edge of the desk like marks on a ruler.][6]

In twenty twenty, one of the most famous models had room for about two thousand tokens. That's just a few pages. [Visual: the desk shrinks to the size of a school desk; three sheets cover it completely.][6][7]

Five years later, there were models small enough for a good home computer, with room for about a hundred and thirty thousand. That's a whole novel. [Visual: with a deep wooden creak, the desk stretches; hundreds of pages riffle in and bind themselves into one thick book.][6][8]

And some models now have room for about a million. That's around eight novels, all open at the same time. [Visual — HOLD ~4 s: the desk grows like a runway, past both sides of the screen; the camera has to fly backward to keep up; eight giant books slam down in a row, and the first three sheets are a speck in the corner.][9]

That sounds like more than anyone could need. But everything has to share it: the hidden page, your files, the whole conversation, the scratch paper, and the answer. Add a few long reports, and even a giant desk can fill up. [Visual: reports rain down and pile up; the free space closes in from all sides until one last bright gap is left, and a sheet covers it.]

## 9. When the desk is full

So what happens when there's no more room? That's up to the helper, not the expert. And there are three common choices. [Visual: the helper's hands hover over the crowded desk, holding one new sheet with nowhere to put it.]

Choice one: stop. The app tells you this chat is too long, and you have to start another. [Visual: the hands stop in mid-air; a shutter rolls down in front of the desk and the new sheet slides off it.][1]

Choice two: take away the oldest pages, to make room for the new ones. And what was on our oldest page? [Visual — HOLD ~4 s: a new sheet pushes in at the bottom and one falls off at the top; push, fall, push, fall; the amber note slides closer to the edge each time, teeters, and drops into the dark.][1]

Mia's allergy. And here's the sneaky part. You can still scroll up and see it on your screen. But it's no longer on the desk. You can see it. The model can't. [Visual — HOLD ~3 s: split view; on the left, a thumb scrolls up the phone and the amber message is right there; on the right, a bare patch of wood where the note used to be; the amber thread between them snaps.]

Choice three: summarize. The helper squeezes the old pages into one short note, and puts that on the desk instead. Claude's app, for example, can do this in very long chats, when certain settings are on. [Visual: the hands gather a tall stack and press down; it folds, and folds again, into one small card; the desk around it opens up.][10]

It's a smart way to save space. But a short note can't hold everything. A good one says: "Planning Mia's dinner. No peanuts!" A careless one says: "Talked about food, music, and flowers." [Visual — HOLD ~4 s: two cards flip over; amber light shines through the first; on the second, the last trace of amber crumbles to dust and blows away.]

So if an AI suddenly forgets something in a very long chat, it isn't being rude, and it may not be broken. Just ask yourself: is it still on the desk? [Visual: the dessert question lands again; the lamp's beam sweeps the desk, crosses the bare patch, and keeps going without slowing down.]

## 10. Why not a giant desk?

So why not give every AI an enormous desk, and put everything on it? There are two problems. [Visual: the desk swells greedily; the helper shovels on books, letters, menus, maps; the legs begin to bend.]

The first is work. Think of Mia's party. Every guest who arrives shakes hands with everyone who's already there. Five guests make ten handshakes. Ten guests make forty-five. And twenty guests make a hundred and ninety. [Visual — HOLD ~4 s: five dots of light meet and each handshake leaves a thread; ten dots, then twenty, and the threads multiply into a dazzling web that fills the room; a counter ticks 10, 45, 190.]

That's what attention does. Each token is compared with the tokens before it. So a thousand tokens make almost half a million pairs. In math, we say it grows with the square: twice the text, about four times the pairs. Ten times the text, about a hundred times the pairs. [Visual — HOLD ~4 s: tiles line up along two sides of a square and the pairs fill it as points of light; the side doubles and four squares fit inside; the side grows ten times and the camera rushes back from a grid of a hundred; "pairs ≈ n² ÷ 2" is written by the last thread.][11]

Engineers have found shortcuts. But more text still usually means more time, and more money. [Visual: the grid folds along bright creases and shrinks, but keeps glowing hot; a clock hand spins and coins trickle off the desk.]

The second problem is stranger. Let's try something. I'll read you a list for the party. Just listen. Candles. Balloons. Lemons. Napkins. Flowers. Ribbon. Matches. Ice. Cake. [Visual: each object pops up out of the dark as it is named, spins once, and vanishes before the next one; nothing stays on screen.]

What was the first thing? Candles. The last thing? Cake. And what came right after napkins? [Visual — HOLD ~3 s: a candle pops back at once; a cake pops back at once; then a grey question mark turns slowly in the middle, with blurry shapes drifting past behind it.]

It was flowers. That one's harder, isn't it? AI models can have a similar weakness, though for different reasons. In a well-known study from twenty twenty-three, they often did best when the answer was near the beginning or the end of a long text. In the middle, they missed it more. In some tests, one model did worse with the right page buried in the middle than with no pages at all. [Visual: the flowers bloom out of the blur; then a long row of pages; the amber note is slipped in at the start and lights brightly, at the end and lights brightly, in the middle and only glimmers.][12]

Newer models are better at this. But even in a later test of eighteen models, longer texts made the results less reliable. So a bigger desk isn't the same as a better memory. Sometimes, it's just a bigger mess. [Visual — HOLD ~3 s: paper pours down in a blizzard and becomes a mountain; deep inside there's a faint amber glow; the camera tunnels toward it and only just reaches it.][13]

## 11. A clean desk

And now, we can solve our mystery. Why did the new chat suggest peanuts? [Visual: the red plate with the peanut roll spins back in and freezes in mid-air.]

Because a new chat starts with a clean desk. The hidden page is there. Your new question is there. But the old conversation is not. And with memory switched off, the helper didn't add anything from it. [Visual — HOLD ~3 s: a gust of wind sweeps every sheet away; the helper lays down one page, then one small question; they look tiny on all that empty wood.]

So the model didn't forget the allergy. On this desk, nobody ever mentioned it. Same W. Different X. Attention had nothing to find, so the odds of "peanut" went up. [Visual: the lamp's beam crosses the desk in a blink, because there is so little to read, and stops on the word "dessert"; the small machine from section 7 flashes past with its W unchanged and a tiny X; the "peanut" bar from section 5 rises again; the figure offers the peanut roll in good faith.]

Notice that this has nothing to do with time. Go back to the old chat tomorrow, or even next month, and ask there. The app has saved that conversation, so it puts it all back on the desk. And as long as it still fits, Mia's allergy is there too. It's not about when you ask. It's about which chat you ask in. [Visual — HOLD ~3 s: two chats side by side, the old one and the new one; calendar pages whirl past behind both; the question drops into the old chat and the sheets fly back onto its desk, amber note glowing; the same question drops into the new chat and its desk stays bare.]

And a clean desk isn't always bad. If you've finished with the party, and now you need help with a letter to your landlord, you don't want balloons and playlists in the way. New topic? A new chat is often better. [Visual: a serious letter lies tangled in streamers and a balloon; the wind sweeps again, and the letter lies alone, crisp and clear, under the lamp.]

But some things, you'd like it to know every time. [Visual: outside the circle of lamplight, the amber note floats in the dark and taps gently at the edge of the desk.]

## 12. The notebook

That's why many apps now have a feature called memory. ChatGPT has one. So does Claude. With memory on, a brand-new chat can already know something about you. [Visual: a new chat opens, and this time a warm amber light is already glowing behind the glass.][14][15]

Has the expert finally learned to remember? Not really. The helper got a notebook. [Visual — HOLD ~3 s: the camera swings to the figure, still blank after its last answer; then across to the helper's hands, which open a small, worn notebook with a satisfying creak.]

While you chat, the helper writes down things that seem useful. "Mia is allergic to peanuts." The notebook stays on a shelf, next to the desk. Not on it. [Visual: a pen of light copies the amber note onto a page; the book closes, still glowing at the edges, and slides onto a shelf just outside the lamplight.]

The next time you start a chat, the helper looks in the notebook, finds the notes that seem to fit, and puts them on the desk. The expert reads them, and answers as if they'd known you for years. [Visual — HOLD ~4 s: a clean desk; the notebook flies open and its pages riffle; one page lifts out, glides through the dark and lands beside the question; the figure lights up amber.]

Peanut ice cream? No. Mango pudding. The expert didn't change. The desk did. [Visual: on the plate, the peanut roll melts and re-forms as the mango pudding; the plate turns from red to green.]

Some apps can also search your old chats for a useful piece, and bring it back in the same way. [Visual: a wall of closed drawers; a beam of light runs along them, one drawer shoots open and a single strip of chat flies to the desk.][14][15]

But a notebook isn't perfect. A note can be missing, or out of date. And some apps won't save health details, like an allergy, unless you allow it. So have a look at what's written there. In both of those apps, you can read your notes, change them, or turn memory off. What you get depends on your plan and your settings. [Visual: the notebook turns to face us; a cursor rubs out an old line and writes a new one; then a switch flips and the glow at the edge of the pages goes out.][14][15]

## 13. The library

There's one more trick, and it's a big one. Say the caterer sends you a catalog. Three hundred pages, with every dish and every ingredient. Which desserts are safe for Mia? [Visual: a catalog as thick as a brick crashes onto the party table and makes the plates jump; its pages fan up into a wall.]

You could drop the whole thing on the desk. But we know the problems now. It's a lot of work, and the one line that matters can get lost. [Visual: the wall of pages topples onto the desk; the legs bend, the clock hand spins, and the amber glow sinks out of sight.]

So the helper does what a good librarian would do. It cuts the catalog into short pieces, and arranges them by meaning. Cakes near cakes. Drinks near drinks. And everything about nuts, close together. [Visual — HOLD ~4 s: the wall bursts into hundreds of slips; they swirl through the dark like starlings and settle into glowing islands, each with its own colour.][16]

How can a computer sort by meaning? With embeddings again. Each piece becomes a list of numbers. Picture that list as an arrow. If two pieces mean similar things, their arrows point in nearly the same direction. So the computer checks the angle between them. If you remember the cosine from school, this is where it comes in. The same direction scores one. The further apart they point, the lower the score. [Visual — HOLD ~4 s: a slip turns into a barcode and the barcode into an arrow; arrows spring from one centre like a dandelion; two swing almost together and the gap between them closes to a sliver; a third points well away from them and its score sinks.][22]

Now you ask about peanuts, and your question becomes an arrow too. A page that says "groundnuts" might score nine tenths, even though it's a different word. A page about lemonade might score one tenth. The helper brings back the best few, and lays them next to your question. [Visual — HOLD ~4 s: the question becomes a bright arrow and sweeps across the islands like a compass needle; it settles on one; three slips light up; the word "groundnuts" on one of them glows the same amber as "peanuts"; they fly back to the desk.]

It has a very long name: retrieval-augmented generation. Or RAG, for short. But you already understand it. Find the right page, put it on the desk, and then answer. [Visual: three quick moves, one per phrase: a slip is plucked from an island, it lands on the desk, and an answer grows out of it.][16]

It's a great help, but it isn't magic. If the helper brings the wrong page, the expert never sees the right one. And even with the right page, they can still make a mistake. So for a real allergy, always ask the kitchen. [Visual — HOLD ~3 s: the spark dives into the wrong island and brings back a drinks slip; the right one waits in the dark, glowing; then a cook's hand slides the real ingredient label across the table.]

## 14. Is it on the desk?

So, let's look at that desk one last time. [Visual: the dark room again, the single lamp, the figure at the desk, exactly as we first saw it.]

A chat seems to remember, because everything is put back on the desk each time, and attention finds the words that matter. When the desk is full, something has to go. A new chat starts with a clean desk. And a memory feature, or a search, puts the right page back. [Visual — HOLD ~4 s: one unbroken camera flight: along the paper staircase, over the desk's edge, through the gust of wind, past the notebook and the glowing islands; the amber note leaps from each scene to the next and lands under the lamp.]

And that gives you some simple habits. If something really matters, say it again, right next to your question. If you change the subject, start a new chat. And if a long chat gets confused, ask for a short summary, check that nothing important is missing, and take it with you to a new one. [Visual: three quick actions: the amber note is moved down beside the question; the wind clears the desk; a stack folds into a card, a missing amber line is written in by hand, and the card lands on a clean desk.]

So the next time an AI forgets something, don't ask, "Why can't it remember?" Ask, "Is it on the desk?" [Visual — HOLD ~3 s: the chat window from the opening slides in and turns to glass; behind it we see the lamp, the desk, and the amber note lying safely in the light.]

If this helped, please like the video and subscribe. [Visual: Like / Subscribe / bell, centred, with the animated cursor clicks.]

But here's something odd. Sometimes, the right page is on the desk. It's right there, under the lamp. And the AI still gives you an answer that sounds completely sure of itself, and is completely wrong. Why would it make something up? That's our next episode. [Visual: the beam passes over a clear, bright line; the figure writes a smooth, confident answer; one word in it flickers and turns hollow, and there is nothing behind it.]

---

## Pronunciation guide for narration (not spoken)

| Written | Say |
|---|---|
| Mia | "MEE-uh" |
| ChatGPT | "Chat G-P-T" |
| Claude | "clawd" (rhymes with "fraud") |
| token | "TOH-kuhn" |
| W, X, Y | the letters: "double-u", "ex", "why" |
| KV | "K-V" (spell it) |
| cosine | "KOH-sine" |
| embedding | "em-BED-ing" |
| RAG | "rag", one word, like the cloth |
| retrieval-augmented | "ri-TREE-vuhl awg-MEN-tid" |
| twenty twenty / twenty twenty-three | years, said as written |

## Visual-production notes (not spoken)

- **One room.** The desk, the lamp, the faceless figure, the helper's hands and the amber note are the film's only main props. New ideas are new actions in the same room, not new diagrams.
- **Amber is reserved** for the "Mia · no peanuts" note and its light. Use other colours for everything else.
- **No text that repeats the voice.** Words appear only as chat messages, writing on sheets or cards, tiles, and the carved label CONTEXT WINDOW.
- **The figure is not a person.** No face, age or gender; it is a shape of soft light. Section 2 shows once that it is a machine.
- **Section 4, one run per token:** the network gives scores for the next token, and separate software turns them into chances and picks one (Deep Dive 04). Show the pick as an action outside the glass machine. Within one answer, saved work means that old tokens are not recomputed from zero; section 7 covers that.
- **Section 5 numbers (illustrative):** attention 40 + 30 + 20 + 10 = 100. Odds with the note: mango 60%, peanut under 1%; without it: peanut 25%, and mango may fall to about 40%. A real model has many attention heads per layer, each with its own pattern, and they are rarely this tidy. A word can be more than one token; the film treats these words as one. The 2,880 numbers and 24 layers are from gpt-oss-20b.
- **Section 5 map:** later layers change each token's numbers according to its context, so the embedding is the starting point.
- **Section 4, scratch paper:** old scratch paper is kept for later turns by some models and removed by others, so do not show it in the section 6 staircase. The effort levels and their names differ between products. The dial must not look like the temperature dial from Deep Dive 04.
- **Section 6, who puts the pages back:** depending on the product, the app or the provider's servers hold the history, so the narration says "the app, and the computers behind it". Do not show the user's phone uploading everything as the only case.
- **Section 7, y = w × x:** a picture, not the real equation. A real model is a long chain of such multiplications with non-linear steps between them. Its output is a set of scores for the next token; one is then picked, which is why the same X can still give a different answer (Deep Dive 04). The feedback loop runs on two levels: inside an answer, each new token joins X; between turns, the app or its servers add the answer and the next message. W is used instead of a because it stands for weights and is clear when read aloud.
- **Section 7, stateless:** the word means that the output depends only on the current input, and nothing is carried over from one call to the next. That is a separate fact from the weights being fixed; the narration says both. This describes the model. Some provider services do store the conversation, and a KV cache stores finished work; neither changes W, and the text still goes in as X.
- **Section 7, KV cache:** keys and values exist for each layer. The token being computed also has a query, which is the "how useful are you to me?" of section 5; it is not named.
- **Section 6 staircase:** a round is 200 tokens (message 50, reply 150), so round *n* is given 200(*n* − 1) + 50 tokens, and 50 rounds add up to 247,500. Hidden pages are left out. "Fifty times" assumes nothing has been cut yet; section 9 then shows what happens when it is.
- **Section 8 scale:** about 2,000 → about 131,000 → about 1,000,000 tokens. Desk areas should be to scale (about 1 : 64 : 488), so the first sheets end up as a speck. Counters are optional and stay small.
- **Section 9:** common choices, not a full list; products combine them.
- **Section 10 handshakes:** pairs, *n*(*n* − 1)/2, so 5, 10, 20 and 1,000 give 10, 45, 190 and 499,500. "Four times" and "a hundred times" hold for the standard attention design as texts get long. With a KV cache, the pairs are still compared, but the old keys and values are not computed again. The on-screen formula is the approximation n² ÷ 2.
- **Section 10 list test:** objects must vanish before the next one appears, or the test does not work. Order: candles, balloons, lemons, napkins, flowers, ribbon, matches, ice, cake.
- **Section 12:** products differ. Some place notes on the desk at the start; others let the model ask for a search. Both end as text in the window. Names are spoken only: no logos or copied interfaces. An allergy is health information, which Claude, for example, does not save by default,[15] so the demo is a generic app.
- **Section 10 study:** "worse than with no pages at all" is GPT-3.5-Turbo with 20 or 30 documents, against 56.1% without documents.[12]
- **Section 13 arrows:** similarity scores 0.9 and 0.1 are illustrative; real scores depend on the embedding model and often sit closer together. Cosine similarity is a common choice, not the only one.
- **Section 13 islands:** a picture of an embedding space, which has far more than two or three dimensions. Many real systems combine it with ordinary keyword search.
- **Ending:** no episode number on screen.
- **Re-check before recording:** that chat apps still offer a choice of thinking levels; that ChatGPT and Claude both still offer memory and past-chat search, and ways to view, change and switch off memory; that Claude's app still summarizes long chats (it needs code execution turned on); and that room for about a million tokens is still a fair top example.

## Sources (not spoken)

Checked on 2026-12-23. [1], [4] and [15] were opened directly; the others were confirmed through search extracts of the page named, because this environment could not open those sites.

[1]: https://platform.claude.com/docs/en/build-with-claude/context-windows "Anthropic, Context windows: definition, output counts, error when the input is too long, first-in-first-out in chat interfaces, 1M-token models"
[2]: https://platform.claude.com/docs/en/release-notes/system-prompts "Anthropic, System prompts: the app gives the model information such as the current date at the start of a conversation"
[3]: https://developers.openai.com/api/docs/guides/conversation-state "OpenAI, Conversation state: earlier turns are passed as context; earlier tokens in a chain are billed as input again"
[4]: https://platform.claude.com/docs/en/build-with-claude/prompt-caching "Anthropic, Prompt caching: reuse of work on a repeated start of the text"
[5]: https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance "OpenAI, How your data is used to improve model performance: setting that controls training on chats"
[6]: https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens "OpenAI, Understanding and counting tokens: 100 tokens is about 75 English words, so 2,048 is about 1,500 words and 131,072 about 98,000"
[7]: https://arxiv.org/abs/2005.14165 "Brown et al., Language Models are Few-Shot Learners (2020): GPT-3, context window of 2,048 tokens"
[8]: https://arxiv.org/abs/2508.10925 "OpenAI, gpt-oss model card (2025): context length of 131,072 tokens; see also the openai/gpt-oss README on running gpt-oss-20b within 16 GB of memory"
[9]: https://ai.google.dev/gemini-api/docs/long-context "Google, Long context: 1 million tokens is about 8 average-length English novels"
[10]: https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work "Anthropic, usage and length limits: earlier messages are summarized when a chat nears the limit (with code execution on)"
[11]: https://arxiv.org/abs/1706.03762 "Vaswani et al., Attention Is All You Need (2017): self-attention cost grows with the square of the length"
[12]: https://arxiv.org/abs/2307.03172 "Liu et al., Lost in the Middle (2023): U-shaped performance by position of the relevant information"
[13]: https://research.trychroma.com/context-rot "Hong, Troynikov & Huber, Context Rot, Chroma technical report (2025): 18 models, performance varies as input grows, even on simple tasks"
[14]: https://help.openai.com/en/articles/8590148-memory-in-chatgpt "OpenAI, Memory in ChatGPT: saved memories, past chats, and controls"
[15]: https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context "Anthropic, chat search and memory: saved topics, search of past chats, controls (view, edit, delete, switch off), health topics not saved by default"
[16]: https://arxiv.org/abs/2005.11401 "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020): retrieving passages from a dense vector index and generating from them"
[17]: https://platform.claude.com/docs/en/build-with-claude/effort "Anthropic, Effort: levels from low to max on the same model; a guide to how much work it does, not a strict budget"
[18]: https://developers.openai.com/api/docs/guides/reasoning "OpenAI, Reasoning models: reasoning tokens come before the answer, take up space in the context window, and are shown only as summaries; effort setting"
[19]: https://huggingface.co/openai/gpt-oss-20b/raw/main/config.json "gpt-oss-20b configuration (hidden size 2,880; 24 layers), as cited in Deep Dive 03"
[20]: https://platform.claude.com/docs/en/build-with-claude/thinking/examples/comparing-effort-levels "Anthropic, Comparing effort levels: one prompt, about 14 to 16 thinking tokens at low and about 2,958 to 6,427 at max"
[21]: https://www.nvidia.com/en-eu/glossary/kv-cache/ "NVIDIA, What is KV cache: stored key and value vectors are reused instead of being recalculated"
[22]: https://developers.openai.com/api/docs/guides/embeddings "OpenAI, Vector embeddings: similar texts have nearby embeddings; cosine similarity recommended"
