"""Puts the narrator, the music and the effects together.
   python mix.py MUSIC.wav OUT.wav   (needs numpy, scipy, soundfile, pyloudnorm)
The voice leads: the music drops under it, and every effect lands on something you can see."""
import json, os, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d

here = os.path.dirname(os.path.abspath(__file__)); SR = 48000
plan, words = (json.load(open(f"{here}/{f}.json")) for f in ("plan", "words"))
END = plan["end"]; N = END * SR
db = lambda x: 10 ** (x / 20)
when = lambda line, n=0: plan["voice"][line] + words[line][n][1]
hp = lambda x, f: sosfilt(butter(2, f, "highpass", fs=SR, output="sos"), x, axis=0)

def limit(x, top, hold=.004, release=.08):
    """look-ahead limiter, so nothing clips"""
    need = np.maximum(1, np.abs(x).max(axis=-1) / top) if x.ndim > 1 else np.maximum(1, np.abs(x) / top)
    g = maximum_filter1d(need, int(hold * 2 * SR) + 1); g = uniform_filter1d(g, int(hold * SR) + 1)
    return x / (g[:, None] if x.ndim > 1 else g)

# ---- voice: even level line to line, gentle squeeze, a little clarity
voice = np.zeros(N); meter = pyln.Meter(SR, block_size=.2)
for line, at in plan["voice"].items():
    x, sr = sf.read(f"{here}/voice/{line}.flac"); x = hp(resample_poly(x, SR, sr), 75)
    x = x + .22 * hp(x, 3500)
    e = np.sqrt(uniform_filter1d(x ** 2, int(.03 * SR)) + 1e-9); knee = np.percentile(e, 60)
    x = x * np.minimum(1, (knee / e) ** .4) if knee > 0 else x
    x = x * db(-16 - meter.integrated_loudness(x)); i = int(at * SR); x = x[: N - i]; voice[i:i + len(x)] += x
voice = limit(voice, db(-3))

# ---- music, ducked by the voice
music, sr = sf.read(sys.argv[1]); assert sr == SR
music = music[:N] + .28 * hp(music[:N], 3000)
talk = maximum_filter1d((np.abs(voice) > db(-34)).astype(float), int(.30 * SR)); talk = uniform_filter1d(talk, int(.16 * SR))
music = music * db(-16.0 - pyln.Meter(SR).integrated_loudness(music)) * db(-12.5 * talk)[:, None]

# ---- effects, each lined up by its loudest moment
fx = np.zeros((N, 2)); cues = []
def cue(name, at, level=-15, pan=0.0, speed=1.0):
    f = next(f for f in sorted(os.listdir(f"{here}/sfx")) if name in f)
    x, sr = sf.read(f"{here}/sfx/{f}"); x = x.mean(axis=1) if x.ndim > 1 else x
    x = resample_poly(x, SR, int(sr * speed)); x = x / np.abs(x).max() * db(level)
    peak = int(np.argmax(uniform_filter1d(np.abs(x), int(.01 * SR))))
    i = int(at * SR) - peak; a = max(0, -i); x = x[a:]; i = max(0, i); x = x[: N - i]
    fx[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.41; fx[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.41
    cues.append((round(at, 2), name))

cue("pop", 2.45, -10, .3); cue("pop", 2.60, -12, .3, 1.3)              # the message arrives
cue("riser", 3.75, -20)
cue("boom", when("a2", 7), -9); cue("boom", when("a2", 9) + .04, -7)     # 3 weeks LATE
cue("whip_pan", 6.0, -12); cue("pop", 6.42, -12, .3)
cue("boom", 8.0, -12)
cue("glitch", 10.02, -13)
for i in range(1, 5): cue("mouse_click", 10 + i * .4, -12, 0, .7)       # the days flick back
cue("riser", 11.8, -18); cue("whoosh", 11.95, -12)
cue("boom", when("b1", 8) - .02, -13); cue("pop", when("b1", 9) + .12, -12)
cue("whoosh", 14.0, -13); cue("pop", when("b2", 5) + .08, -12, .3)
cue("swish", 16.0, -13)
cue("pop", when("b2", 9), -9, .35); cue("pop", when("b2", 13), -9, .35, 1.2)
cue("whip_pan", 18.5, -13)
for i in range(3): cue("swish", 18.78 + i * .25, -15, (i - 1) * .5, 1 + i * .08)
cue("mouse_click", 20.5, -6, -.4); cue("boom", 21.0, -6); cue("sparkle", 21.25, -14)
cue("whoosh", 21.95, -12); cue("pop", 23.1, -12)
cue("swish", 24.0, -14)
for i in range(6): cue("pop", when("c2", 7) + .12 + i * .09, -17, (i - 2.5) * .15, .8 + i * .1)
cue("whoosh", 29.3, -17)
for i in range(5): cue("pop", when("c3", 0) + .15 + i * .125, -14, (i - 2) * .3, .9 + i * .08)
cue("whoosh", when("c3", 7) - .2, -15); cue("pop", when("c3", 7) + .1, -9)
cue("whoosh", 32.0, -13)
for i in range(3): cue("pop", 33.03 + i * .5, -9, (i - 1) * .5, 1 + i * .15)
cue("whoosh", 35.95, -12)
for i in range(20):
    if i != 13: cue("mouse_click", 37.5 + i * .125, -17, (i - 10) / 14, 1 + i * .02)
cue("glitch", 39.25, -19, .4); cue("boom", when("d1b", 6) + .5, -10)
cue("swish", 42.9, -14); cue("whoosh", 43.95, -12)
for i in range(3): cue("boom", when("d2b", 0) + .05 + i * .25, -15, (i - 1) * .4)
for i in range(9): cue("pop", 47.5 + i * .25, -12, (i % 3 - 1) * .4, .85 + i * .06)
cue("sparkle", when("d2b", 13) + 1.7, -14)
cue("swish", 51.05, -14); cue("whoosh", 51.95, -12)
for i in range(7): cue("paint_swipe", 52.2 + i * .22, -21, (i % 2 - .5) * .8, 1.3)
cue("boom", 54.0, -5); cue("boom", when("d3c", 6), -8)
for i in range(6): cue("swish", 57.6 + i * .25, -16, (i % 2 - .5) * 1.2, 1 + i * .05)
cue("boom", when("d3d", 6), -8); cue("sparkle", when("d3d", 6) + .25, -14)
cue("whoosh", 59.95, -12)
for i in range(12): cue("mouse_click", 61.75 + i * .25, -17, (i * 5 % 12 - 6) / 8, .9)
cue("boom", when("e1", 17), -7)
cue("whip_pan", 67.0, -13); cue("pop", when("e2", 1) + .05, -11); cue("swish", when("e2", 3), -15)
cue("boom", when("e2", 8), -8)
for i in range(15): cue("pop", when("e2", 16) - .3 + i * .0625, -18, (i - 7) / 9, .8 + i * .04)
cue("whoosh", 73.5, -13); cue("pop", 73.85, -13, -.4)
cue("paint_swipe", when("e3", 3) + .3, -17)
cue("whoosh", when("e3", 12) - .2, -14); cue("sparkle", when("e3", 12) + .1, -11)
cue("swish", 80.0, -14); cue("pop", when("f1", 7) + .08, -10, .4)
cue("whoosh", 85.95, -12); cue("pop", 88.05, -10); cue("mouse_click", 89.5, -5); cue("sparkle", 89.6, -14)
fx *= db(-3.5 * talk)[:, None]

mix = voice[:, None] + music + fx
if os.environ.get("REPORT"):
    m = pyln.Meter(SR); on = talk > .9
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    print(f"while talking, voice over music {rms(voice[on]) - rms(music[on].mean(axis=1)):.1f} dB, over effects {rms(voice[on]) - rms(fx[on].mean(axis=1)):.1f} dB; {len(cues)} cues")
for _ in range(2): mix = limit(mix * db(-14.5 - pyln.Meter(SR).integrated_loudness(mix)), db(-2.0))
sf.write(sys.argv[2], mix, SR, subtype="PCM_24")
