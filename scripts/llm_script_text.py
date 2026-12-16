"""Shared helper: the spoken text of each section of the LLM deep-dive script."""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, 'docs/series-planning/llm-deep-dive-narrator-script-v2.md')


def sections():
    src = open(SCRIPT, encoding='utf-8').read()
    body = src.split('\n---\n', 1)[1].split('\n## Pronunciation')[0]
    parts = re.split(r'\n## (\d+)\. ([^\n]*)\n', '\n' + body)
    out = []
    for i in range(1, len(parts), 3):
        text = parts[i + 2]
        text = re.sub(r'\[Visual[^\]]*\]', ' ', text)
        text = re.sub(r'\[\d+\]', ' ', text)
        text = re.sub(r'\n---\s*$', '', text.strip())
        out.append((int(parts[i]), parts[i + 1].strip(), ' '.join(text.split())))
    return out
