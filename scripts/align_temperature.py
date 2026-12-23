"""Forced alignment of the Deep Dive 04 narration against its script (pocketsphinx).

align(path) -> list of dicts {w, s, e, sec, para, end} for every spoken word of the script,
where `end` is 'sent' / 'para' / 'sec' when the word ends a sentence / paragraph / section.
"""
import os, re, subprocess, tempfile, wave
import pocketsphinx
from pocketsphinx import Decoder
from temperature_script_text import sections

MD = os.path.join(os.path.dirname(pocketsphinx.__file__), 'model', 'en-us')
EXTRA = {
    'caf': 'K AE F EY', 'chatbot': 'CH AE T B AA T', 'chatgpt': 'CH AE T JH IY P IY T IY', 'daan': 'D AA AA N',
    'favourites': 'F EY V ER IH T S', 'gpt': 'JH IY P IY T IY', 'logits': 'L OW JH IH T S', 'maths': 'M AE TH S',
    'openai': 'OW P AH N EY AY', "openai's": 'OW P AH N EY AY Z', 'reshapes': 'R IY SH EY P S', 'softmax': 'S AO F T M AE K S',
    'oss2': 'OW EH S EH S',
}
SPOKEN = {'5.0': 'five point oh', '3.9': 'three point nine', '3.1': 'three point one', '2.5': 'two point five',
          'gpt-oss': 'gpt oss2', 'café': 'caf', "da'an": 'daan', 'top-k': 'top k', 'top-p': 'top p'}


def script_words(secs=None):
    out = []
    for si, (_, _, paras) in enumerate(secs or sections()):
        for pi, p in enumerate(paras):
            ws = [w for w in p['text'].replace('—', ' — ').split() if re.search(r'[A-Za-z0-9]', w)]
            for k, w in enumerate(ws):
                end = None
                if re.search(r'[.?!]["”’)]*$', w) and not re.fullmatch(r'\d+\.\d+', w):
                    end = 'sent'
                if k == len(ws) - 1:
                    end = 'para'
                out.append({'w': w.replace('’', "'"), 'sec': si, 'para': pi, 'end': end, 'hold': p['hold'] if k == len(ws) - 1 else 0})
        out[-1]['end'] = 'sec'
    return out


def tokens(words, spoken=SPOKEN):
    toks = []
    for ri, wd in enumerate(words):
        w = wd['w']
        key = re.sub(r"[^a-z0-9'\-.é]", '', w.lower()).strip("'.").rstrip(',')
        if key in spoken:
            parts = spoken[key].split()
        else:
            parts = re.sub(r"[^a-zA-Z'\-]", '', w).lower().strip("'").split('-')
        toks += [(p.strip("'"), ri) for p in parts if p.strip("'")]
    return toks


def align(path, spoken=SPOKEN, secs=None, extra=None):
    words = script_words(secs)
    toks = tokens(words, spoken)
    with tempfile.TemporaryDirectory() as td:
        wav = os.path.join(td, 'a.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-ac', '1', '-ar', '16000', wav], check=True)
        d = Decoder(hmm=os.path.join(MD, 'en-us'), dict=os.path.join(MD, 'cmudict-en-us.dict'), loglevel='FATAL',
                    beam=1e-80, wbeam=1e-60, pbeam=1e-80)
        for w, p in {**EXTRA, **(extra or {})}.items():
            d.add_word(w, p, False)
        d.set_align_text(' '.join(t for t, _ in toks))
        wf = wave.open(wav, 'rb')
        d.start_utt(); d.process_raw(wf.readframes(wf.getnframes()), full_utt=True); d.end_utt()
    segs = [(s.word.split('(')[0], s.start_frame / 100, s.end_frame / 100) for s in d.seg()
            if s.word not in ('<sil>', '<s>', '</s>', '(NULL)', '[NOISE]')]
    times = [[None, None] for _ in words]
    j = 0
    for t, ri in toks:
        while j < len(segs) and segs[j][0] != t:
            j += 1
        if j >= len(segs) and ri == len(words) - 1 and times[ri - 1][1]:
            # the decoder sometimes drops the very last word: place it straight after the previous one
            times[ri] = [times[ri - 1][1], times[ri - 1][1] + 0.45]
            break
        if j >= len(segs):
            raise SystemExit(f'alignment lost at {t!r} (word {ri}: {words[ri]["w"]})')
        if times[ri][0] is None:
            times[ri][0] = segs[j][1]
        times[ri][1] = segs[j][2]
        j += 1
    for wd, (a, b) in zip(words, times):
        wd['s'], wd['e'] = a, b
    return words
