"""Spoken text of the Deep Dive 04 (temperature & sampling) narration script.

sections() -> [(number, title, [paragraph, ...])], where each paragraph is
{'text': spoken text, 'hold': seconds of HOLD requested after it (0 if none)}.
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, 'docs/series-planning/temperature-narrator-script.md')


def sections():
    src = open(SCRIPT, encoding='utf-8').read()
    body = src.split('\n---\n', 1)[1].split('\n## Pronunciation')[0]
    parts = re.split(r'\n## (\d+)\. ([^\n]*)\n', '\n' + body)
    out = []
    for i in range(1, len(parts), 3):
        paras = []
        for para in re.split(r'\n\s*\n', parts[i + 2].strip()):
            para = re.sub(r'\n---\s*$', '', para.strip())
            if not para or para == '---':
                continue
            holds = [int(h) for h in re.findall(r'HOLD ~(\d+) s', para)]
            text = re.sub(r'\[Visual[^\]]*\]', ' ', para)
            text = re.sub(r'\[\d+\]', ' ', text)
            text = ' '.join(text.split())
            if text:
                paras.append({'text': text, 'hold': max(holds) if holds else 0})
        out.append((int(parts[i]), parts[i + 1].strip(), paras))
    return out


if __name__ == '__main__':
    for n, t, ps in sections():
        print(n, t, len(ps), sum(len(p['text'].split()) for p in ps), [p['hold'] for p in ps if p['hold']])
