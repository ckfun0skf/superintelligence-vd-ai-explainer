#!/usr/bin/env python3
"""Spoken text of the Deep Dive 05 (context window & memory) narration script.

sections() -> [(number, title, [paragraph, ...])], the same shape as temperature_script_text.sections().
Run directly to print word counts, or with --write to regenerate the spoken-only file for the voice render,
so that file can never drift from the script.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, 'docs/series-planning/context-window-narrator-script.md')
SPOKEN_FILE = os.path.join(ROOT, 'docs/series-planning/context-window-spoken-only.txt')
# written form -> how the voice should read it (spoken-only file)
SAY = {'ChatGPT': 'Chat G-P-T', 'RAG': 'rag', 'KV cache': 'K-V cache'}


def sections():
    src = open(SCRIPT, encoding='utf-8').read()
    body = src.split('\n---\n', 1)[1].split('\n## Pronunciation')[0]
    parts = re.split(r'\n## (\d+)\. ([^\n]*)\n', '\n' + body)
    out = []
    for i in range(1, len(parts), 3):
        paras = []
        for para in re.split(r'\n\s*\n', parts[i + 2].strip()):
            holds = [int(h) for h in re.findall(r'HOLD ~(\d+) s', para)]
            text = re.sub(r'\[Visual[^\]]*\]', ' ', para)
            text = re.sub(r'\[\d+\]', ' ', text)
            text = ' '.join(text.split())
            if text and text != '---':
                paras.append({'text': text, 'hold': max(holds) if holds else 0})
        out.append((int(parts[i]), parts[i + 1].strip(), paras))
    return out


def spoken():
    blocks = []
    for n, _, paras in sections():
        text = '\n\n'.join(p['text'] for p in paras)
        for a, b in SAY.items():
            text = text.replace(a, b)
        blocks.append(f'=== SECTION {n} ===\n\n{text}')
    return '\n\n\n'.join(blocks) + '\n'


if __name__ == '__main__':
    if '--write' in sys.argv:
        open(SPOKEN_FILE, 'w', encoding='utf-8').write(spoken())
    words = 0
    for n, t, ps in sections():
        w = sum(len(p['text'].split()) for p in ps)
        words += w
        print(n, t, len(ps), w, [p['hold'] for p in ps if p['hold']])
    print('total words', words)
