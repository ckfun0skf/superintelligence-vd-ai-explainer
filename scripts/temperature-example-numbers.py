#!/usr/bin/env python3
"""Illustrative next-token numbers for Deep Dive 04 (temperature and sampling).

Every percentage in the narration script and on screen comes from this ONE fixed set of
example scores (logits) for "The cat sat on the ___". They are illustrative, not measured
from a real model. Run:  python3 scripts/temperature-example-numbers.py

Pipeline used (as in the narration):  logits -> divide by T -> softmax -> top-p trim -> renormalise.
"""
import math

VOCAB = 201_088  # gpt-oss-20b vocabulary size (o200k_harmony)

# The four named candidates, with the exact scores shown on screen.
TOP = [('mat', 5.0), ('sofa', 3.9), ('floor', 3.1), ('rug', 2.5)]

# "Everything else": the other 201,084 tokens, as three simple tiers (count, score).
TAIL = [
    (84, -3.0),        # odd but possible words ("bed", "roof", ...)
    (1_000, -7.0),     # unlikely words
    (200_000, -11.5),  # the huge crowd that makes no sense here
]
assert len(TOP) + sum(c for c, _ in TAIL) == VOCAB


def probabilities(T):
    """Softmax of (logits / T). Returns ({token: p}, tail_total_p)."""
    w = {name: math.exp(s / T) for name, s in TOP}
    tail = sum(c * math.exp(s / T) for c, s in TAIL)
    z = sum(w.values()) + tail
    return {k: v / z for k, v in w.items()}, tail / z


def top_p(probs, p):
    """Keep the most likely tokens until their total reaches p, then renormalise."""
    kept, total = [], 0.0
    for name, q in sorted(probs.items(), key=lambda kv: -kv[1]):
        kept.append((name, q)); total += q
        if total >= p:
            break
    return [(n, q / total) for n, q in kept], total


if __name__ == '__main__':
    print('T     ' + '  '.join(f'{n:>6}' for n, _ in TOP) + '  everything else')
    for T in (0.2, 0.5, 0.8, 1.0, 1.3, 1.5, 2.0):
        pr, tail = probabilities(T)
        print(f'{T:<5} ' + '  '.join(f'{100 * pr[n]:5.1f}%' for n, _ in TOP) + f'  {100 * tail:5.1f}%')
    pr, _ = probabilities(1.0)
    kept, total = top_p(pr, 0.90)
    print(f'\nTop-p 0.90 at T = 1: running total {100 * total:.1f}% -> keep ' +
          ', '.join(f'{n} {100 * q:.1f}%' for n, q in kept))
    print('One extra point of score = x%.2f' % math.e)
