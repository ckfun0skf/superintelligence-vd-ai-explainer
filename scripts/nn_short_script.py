"""Narration script for the vertical short "Build an AI that plays Snake" (series/nn-short-snake).

Mirrors series/nn-short-snake/narration-for-manus.md (the text sent to Manus for the voice). Used to
forced-align the Manus audio. `scene` is the storyboard beat in script.md; `pause` is the intended
silence after the line (seconds).
"""
LINES = [
    # scene, text, pause after (s)
    (0, 'Put a number into a machine.', 0.3),
    (0, 'The machine multiplies it by a random number, and out comes an answer.', 0.6),
    (1, 'But the answer is wrong. The right answer is six.', 0.3),
    (1, 'So you nudge the random number up, just a little.', 0.3),
    (1, 'Try again. A bit closer.', 0.6),
    (2, 'But how big should each nudge be?', 0.3),
    (2, 'Nudge too hard, and you fly right past the answer.', 0.3),
    (2, 'So you nudge in proportion to how wrong you are: a big miss, a big nudge. A near miss, a tiny one.', 0.6),
    (3, 'Now do that a thousand times...', 0.8),
    (3, "and congratulations: you've found the right number for one single question.", 0.6),
    (4, 'But real questions have more than one clue.', 0.3),
    (4, 'So you give the machine more inputs, each with its own random number, and add up the results.', 0.6),
    (5, 'But a machine that only multiplies and adds is too simple. It can only draw straight lines.', 0.3),
    (5, 'So you add a switch at the end. It only fires when the total is big enough.', 0.6),
    (6, 'Now copy that machine. Stack the copies into layers, and wire every layer to the next.', 0.3),
    (6, 'Hundreds of random numbers, all working together.', 0.3),
    (6, "Congratulations. You've just built a neural network.", 0.6),
    (7, "But there's another problem. Nudging only works when you know the right answer.", 0.3),
    (7, 'What if all you get is a score?', 0.3),
    (7, 'So you build lots of these, each with its own random numbers, and let them all try the same task at once.', 0.6),
    (8, 'Most of them are terrible.', 0.3),
    (8, 'Keep the best one.', 0.3),
    (8, 'Copy it, change a few of its numbers at random, and run them all again.', 0.6),
    (9, 'But maybe the best one was just lucky.', 0.3),
    (9, 'So each one plays a few rounds, and you keep the best average.', 0.3),
    (9, 'Generation after generation, the score climbs.', 0.3),
    (9, "Congratulations. You've just built a network that evolves by itself. This is called neuroevolution.", 0.6),
    (10, 'So what was the task? Snake.', 0.3),
    (10, 'In the first generation, the snakes crash almost instantly.', 0.3),
    (10, 'By generation ten, they survive, but they just go around in circles.', 0.3),
    (10, 'By generation thirty, they chase the food like they mean it.', 0.6),
    (11, 'The numbers going in? Where the food is, and where the walls are.', 0.3),
    (11, 'The numbers coming out? Turn left, go straight, or turn right.', 0.6),
    (12, 'Now your network plays Snake, a little better every generation.', 0.3),
    (12, 'And when it finally scores perfectly...', 0.8),
    (12, "congratulations. You've just built an AI that plays Snake perfectly.", 0.6),
    (13, 'Want the full story? Watch the complete video on neural networks.', 0.0),
]
