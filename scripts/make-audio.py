"""Generates every audio file in public/audio from src/content/*.json.

Uses the open Kokoro voices through sherpa-onnx, so no account or network is needed at run time.
  pip install sherpa-onnx numpy    (and ffmpeg and espeak-ng on the PATH)
  python scripts/make-audio.py <folder with the kokoro-multi-lang-v1_0 model> [name filter ...]
"""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx as so

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/audio'
MODEL, ONLY = pathlib.Path(sys.argv[1]), sys.argv[2:]
# speaker id, accent, speed
VOICE = {'n': (24, 'gb', .98), 'f1': (21, 'gb', 1), 'm1': (26, 'gb', 1), 'm2': (16, 'us', .97),
         'f2': (22, 'gb', 1), 'f3': (3, 'us', 1)}
_engines = {}

def all_text():
    for f in ('listening', 'drills', 'speaking'):
        yield from re.findall(r'"(?:t|s|card)": ?"([^"]*)"', (ROOT/f'src/content/{f}.json').read_text())
    sp = json.loads((ROOT/'src/content/speaking.json').read_text())
    for t in sp['p1']: yield from t['qs']
    for c in sp['p2']: yield from c['p3']
    yield 'You have one minute to prepare. You can make notes if you wish.'

def lexicon(accent):
    """The model silently skips words that its lexicon lacks, so spell those out with espeak-ng."""
    # "a" is listed as the letter name; here it is the article, and say() writes the letter as "ay".
    base = [l for l in (MODEL/f'lexicon-{accent}-en.txt').open() if l.split(' ', 1)[0] not in ('a', 'ay', 'the')]
    base += ['a ə\n', 'the ð ə\n', 'ay ˈ A\n']
    known = {l.split(' ', 1)[0] for l in base}
    words = {w.strip("'").lower() for t in all_text() for w in re.findall(r"[^\W\d_]+(?:'[^\W\d_]+)*", t)}
    missing = sorted(words - known)
    swaps = [('eɪ', 'A'), ('aɪ', 'I'), ('ɔɪ', 'Y'), ('aʊ', 'W'), ('dʒ', 'ʤ'), ('tʃ', 'ʧ'), ('g', 'ɡ'), ('ʔ', 't')]
    swaps += [('əʊ', 'Q'), ('eə', 'ɛː')] if accent == 'gb' else \
             [('oʊ', 'O'), ('ɜːɹ', 'ɜɹ'), ('ɜː', 'ɜɹ'), ('ɚ', 'əɹ'), ('ɾ', 'T'), ('ː', '')]
    out = pathlib.Path(tempfile.mkdtemp())/'lexicon.txt'
    with out.open('w') as f:
        f.writelines(base)
        for w in missing:
            ipa = subprocess.run(['espeak-ng', '-q', '-v', f"en-{accent}", '--ipa', w], capture_output=True, text=True).stdout
            ipa = re.sub(r'\(.*?\)|[\u0329\u200d\s]', '', ipa)
            for a, b in swaps: ipa = ipa.replace(a, b)
            f.write(f"{w} {' '.join(ipa)}\n")
    print(accent, len(missing), 'words added from espeak-ng', flush=True)
    return out

def engine(accent):
    if accent not in _engines:
        k = so.OfflineTtsKokoroModelConfig(
            model=str(MODEL/'model.onnx'), voices=str(MODEL/'voices.bin'), tokens=str(MODEL/'tokens.txt'),
            data_dir=str(MODEL/'espeak-ng-data'), dict_dir=str(MODEL/'dict'),
            lexicon=str(lexicon(accent)))
        _engines[accent] = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=k, num_threads=1)))
    return _engines[accent]

NUMBERS = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '10': 'ten', '11': 'eleven', '20': 'twenty',
           '21': 'twenty one', '30': 'thirty', '31': 'thirty one', '40': 'forty'}

def say(voice, text):
    text = re.sub(r'\d+', lambda m: NUMBERS[m[0]], text)  # digits are not in the lexicon
    sid, accent, speed = VOICE[voice]
    a = engine(accent).generate(re.sub(r'\bA,', 'ay,', text), sid=sid, speed=speed)
    x = np.array(a.samples, dtype=np.float32)
    loud = np.flatnonzero(np.abs(x) > .004)
    return x[max(0, loud[0]-1200):loud[-1]+2400], a.sample_rate

def save(name, chunks, rate):
    x = np.concatenate(chunks)
    x = x / max(.01, np.abs(x).max()) * .89
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-',
                    '-b:a', '48k', str(OUT/f'{name}.mp3')], input=x.astype('<f4').tobytes(), check=True)
    print(name, round(len(x)/rate, 1), 's', flush=True)

load = lambda f: json.loads((ROOT/'src/content'/f).read_text())
wanted = lambda n: not ONLY or any(n.startswith(o) for o in ONLY)

for part in load('listening.json'):
    if not wanted(part['id']): continue
    chunks, times, t, rate = [], [], 0., 24000
    for line in part['lines']:
        if 'p' in line:
            x = np.zeros(int(line['p']*rate), np.float32); times.append(None)
        else:
            x, rate = say(line['v'], line.get('s', line['t']))
            times.append(round(t, 2))
            x = np.concatenate([x, np.zeros(int(.28*rate), np.float32)])
        chunks.append(x); t += len(x)/rate
    save(part['id'], chunks, rate)
    (OUT/f"{part['id']}.json").write_text(json.dumps(times))

for d in load('drills.json'):
    if wanted(d['id']): save(d['id'], [say(d.get('v', 'f1' if int(d['id'][1:]) % 2 else 'm1'), d['t'])[0]], 24000)

sp = load('speaking.json')
clips = {f"{t['id']}-{i}": q for t in sp['p1'] for i, q in enumerate(t['qs'])}
for c in sp['p2']:
    clips[f"{c['id']}-card"] = f"{c['card']} You have one minute to prepare. You can make notes if you wish."
    clips.update({f"{c['id']}-{i}": q for i, q in enumerate(c['p3'])})
for name, q in clips.items():
    if wanted(name): save(name, [say('f2', q)[0]], 24000)
