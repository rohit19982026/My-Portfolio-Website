"""Narrator lines, one wav per line, with Kokoro-82M (Apache-2.0), an open voice
model that runs on this computer. It is a stock voice, not a copy of anyone's.

  python voice.py MODEL.onnx VOICES.npz OUT_DIR
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, voices, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
k = Kokoro(model, voices)
here = os.path.dirname(os.path.abspath(__file__))
# names and initials the way they are said
SAY = {"kɑːlkˈɑːɾə": "koʊlkˈɑːtə", "kuːmˈɑːɹ": "kʊmˈɑːɹ", "pˈiː.ˈeɪtʃ. dˈeɪɾə": "pˌiːˌeɪtʃ dˈeɪɾə", "ˈeɪ.ˈaɪ.": "ˌeɪˈaɪ", "ˈeɪ.dˈʌbəljˌuː.ˈɛs.": "ˌeɪdˌʌbəljuːˈɛs", "jˈuː.ˈɛs": "jˌuːˈɛs", "pˈiː.ˈɛm": "pˌiːˈɛm"}


def speak(say):
    # the model now and then returns nothing at one speed, so nudge it
    for speed in (1.06, 1.05, 1.07, 1.04, 1.08):
        a, sr = k.create(say, voice="af_heart", speed=speed, is_phonemes=True, trim=False)
        if len(a) and np.isfinite(a).all() and np.abs(a).max() > 0.1: return a, sr
    raise SystemExit("no sound for " + say)


lengths = {}
for key, text, spoken in json.load(open(os.path.join(here, "script.json"))):
    say = k.tokenizer.phonemize(spoken or text, "en-us")
    for old, new in SAY.items(): say = say.replace(old, new)
    a, sr = speak(say)
    loud = np.flatnonzero(np.abs(a) > 0.012)          # trim silence, keep a little air
    a = a[max(0, loud[0] - 240): loud[-1] + 1800].copy()
    a[:200] *= np.linspace(0, 1, 200); a[-1200:] *= np.linspace(1, 0, 1200)
    sf.write(os.path.join(out, key + ".wav"), a, sr)
    # pauses inside the line, so captions can change on them
    e = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, "same")); q = e < 0.008
    gaps, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) / sr > 0.13 and i > 2400 and j < len(q) - 2400: gaps.append([round(i / sr, 2), round(j / sr, 2)])
            i = j
        else: i += 1
    lengths[key] = {"len": round(len(a) / sr, 3), "gaps": gaps}
json.dump(lengths, open(os.path.join(out, "lengths.json"), "w"), indent=1)
