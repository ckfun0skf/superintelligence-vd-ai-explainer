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
    # scene, text, pause after (s)
    (0, "Let's build an AI, starting from the smallest possible piece.", 0.45),
    (0, "Put a number into a machine.", 0.3),
    (0, "The machine multiplies it by a random number, and out comes an answer.", 0.5),
    (1, "Now compare that answer with the right one.", 0.3),
    (1, "Too small? Nudge the random number up, just a little.", 0.3),
    (1, "Try again, and the answer lands a bit closer.", 0.5),
    (2, "Do that a thousand times.", 0.35),
    (2, "Congratulations! You've found the weight for one single question.", 0.6),
    (3, "Now give the machine more inputs, each with its own random number.", 0.3),
    (3, "Stack them into layers, and wire every layer to the next.", 0.3),
    (3, "That's a neural network.", 0.55),
    (4, "But nudging needs the right answer. What if all you get is a score?", 0.4),
    (4, "Then make lots of networks, each with its own random numbers, and let them all try the same task at once.", 0.5),
    (5, "Keep the best one.", 0.25),
    (5, "Copy it, change a few of its numbers at random, and run them all again.", 0.35),
    (5, "Generation after generation, the score climbs.", 0.55),
    (6, "And the task? Snake.", 0.35),
    (6, "The first snakes crash almost instantly.", 0.3),
    (6, "Later ones chase the food like they mean it.", 0.6),
    (7, "Congratulations, you've just built an AI that plays Snake.", 0.5),
    (7, "Want the full story? Watch the complete video on neural networks.", 0.0),
]
