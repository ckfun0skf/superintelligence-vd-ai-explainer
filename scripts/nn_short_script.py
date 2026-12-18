"""Narration script for the vertical short "Build an AI that plays Snake" (series/nn-short-snake).

Each line is synthesised separately (scripts/build-nn-short-audio.py) and followed by `pause` seconds
of silence. `scene` groups lines into the eight storyboard beats (see series/nn-short-snake/script.md).
"""
SCENES = [
    'One number',
    'Nudge',
    'A thousand times',
    'Grow a network',
    'Many networks',
    'Evolution',
    'The reveal',
    'Ending',
]

LINES = [
    # scene, text, pause after (s) — keep in sync with series/nn-short-snake/narration-for-manus.md
    (0, "Let's build an AI from scratch.", 0.3),
    (0, "Take a machine. Put a number into it.", 0.3),
    (0, "The machine multiplies it by a random number, and out comes an answer.", 0.6),
    (1, "But the answer is wrong. The right answer is six.", 0.3),
    (1, "So you nudge the random number up, just a little.", 0.3),
    (1, "Try again. A bit closer.", 0.6),
    (2, "Do that a thousand times...", 0.8),
    (2, "and congratulations: you've found the weight for one single question.", 0.6),
    (3, "But one number can only answer one question.", 0.3),
    (3, "So you give the machine more inputs, each with its own random number.", 0.3),
    (3, "Then you stack them into layers, and wire every layer to the next.", 0.3),
    (3, "You have invented a neural network.", 0.6),
    (4, "But there's another problem. Nudging only works when you know the right answer. What if all you get is a score?", 0.3),
    (4, "So you make lots of networks, each with its own random numbers, and let them all try the same task at once.", 0.6),
    (5, "Keep the best one.", 0.3),
    (5, "Copy it, change a few of its numbers at random, and run them all again.", 0.3),
    (5, "Generation after generation, the score climbs.", 0.6),
    (6, "And the task? Snake.", 0.3),
    (6, "The first snakes crash almost instantly.", 0.3),
    (6, "Later ones chase the food like they mean it.", 0.6),
    (7, "Congratulations, you've just built an AI that plays Snake.", 0.6),
    (7, "Want the full story? Watch the complete video on neural networks.", 0.0),
]
