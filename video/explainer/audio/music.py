"""The soundtrack, written and synthesised here from sine waves and noise: no
samples, no library, nothing to license. 120 BPM, so a beat is 0.5 s, a bar 2 s,
and every scene change in plan.json falls on a beat.

  python music.py OUT.wav
"""
import sys
import numpy as np
from scipy.signal import butter, lfilter, sosfilt, fftconvolve

SR, BEAT, END = 48000, 0.5, 92
N = int((END + 1) * SR)
rng = np.random.default_rng(7)
bus = {k: np.zeros((2, N)) for k in ("drums", "bass", "chords", "lead", "fx")}
send = np.zeros((2, N))          # to the reverb
kicks = []

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)
def noise(d): return rng.uniform(-1, 1, int(d * SR))

def put(name, at, x, gain=1.0, pan=0.0, verb=0.0):
    a = int(round(at * SR))
    if a >= N or a < 0: return
    x = np.atleast_2d(x)
    if len(x) == 1: x = np.vstack([x[0] * np.cos((pan + 1) * np.pi / 4), x[0] * np.sin((pan + 1) * np.pi / 4)]) * 1.2
    x = x[:, : N - a] * gain
    bus[name][:, a:a + x.shape[1]] += x
    if verb: send[:, a:a + x.shape[1]] += x * verb

def env(d, a, r, hold=1.0):
    n = int(d * SR); e = np.ones(n) * hold
    k = max(1, int(a * SR)); e[:k] *= np.linspace(0, 1, k)
    r = min(n, max(1, int(r * SR))); e[-r:] *= np.linspace(1, 0, r) ** 1.6
    return e

# ---- drums
def kick(at, g=1.0, duck=True):
    t = tt(.34); f = 47 + 130 * np.exp(-t / .028)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .13)
    x[:200] += noise(200 / SR + 1e-6)[:200] * np.linspace(.35, 0, 200)
    put("drums", at, np.tanh(x * 1.6), .78 * g)
    if duck: kicks.append(at)
def snare(at, g=1.0):
    t = tt(.24); n = filt(noise(.24), "bandpass", [1100, 9000]) * np.exp(-t / .062)
    b = np.sin(2 * np.pi * (188 + 60 * np.exp(-t / .015)) * t) * np.exp(-t / .055)
    put("drums", at, n * .8 + b * .6, .5 * g, verb=.16)
def clap(at, g=1.0):
    x = np.zeros(int(.22 * SR))
    for o in (0, .011, .021, .031):
        a = int(o * SR); m = len(x) - a
        x[a:] += filt(noise(.22), "bandpass", [900, 5200])[:m] * np.exp(-tt(.22)[:m] / (.009 if o < .03 else .06))
    put("drums", at, x, .42 * g, verb=.22)
def hat(at, g=1.0, open_=False, pan=.25):
    d = .2 if open_ else .05
    put("drums", at, filt(noise(d), "highpass", 7800) * np.exp(-tt(d) / (d / 3.2)), .17 * g, pan)
def taiko(at, g=1.0, f0=62):
    t = tt(.9); f = f0 + 46 * np.exp(-t / .05)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .26) + filt(noise(.9), "bandpass", [180, 900]) * np.exp(-t / .03) * .7
    put("drums", at, np.tanh(x * 1.5), .72 * g, verb=.4)
def tick(at, g=1.0, hi=False):
    t = tt(.05); put("drums", at, np.sin(2 * np.pi * (2900 if hi else 2150) * t) * np.exp(-t / .006) + filt(noise(.05), "highpass", 5000) * np.exp(-t / .003) * .5, .22 * g, -.2 if hi else .2, verb=.12)

# ---- tuned
def saws(m, d, voices=5, spread=.10):
    t = tt(d); out = np.zeros((2, len(t)))
    for i in range(voices):
        det = (i - (voices - 1) / 2) / max(1, (voices - 1) / 2) * spread
        ph = (hz(m + det) * t + rng.random()) % 1
        s = 2 * ph - 1; p = (i / max(1, voices - 1)) * 1.4 - .7
        out[0] += s * np.cos((p + 1) * np.pi / 4); out[1] += s * np.sin((p + 1) * np.pi / 4)
    return out / voices
def pad(at, notes, d, g=1.0, cut=1800, a=.05, r=.3, verb=.35):
    x = sum(saws(m, d) for m in notes)
    x = np.vstack([filt(c, "lowpass", cut) for c in x]) * env(d, a, r)
    put("chords", at, x, .34 * g, verb=verb)
def ep(at, notes, d, g=1.0, verb=.3):
    t = tt(d)
    for i, m in enumerate(notes):
        f = hz(m); x = np.sin(2 * np.pi * f * t + 1.3 * np.exp(-t / .22) * np.sin(2 * np.pi * f * t) + .28 * np.exp(-t / .05) * np.sin(2 * np.pi * 14 * f * t))
        put("chords", at + i * .008, x * np.exp(-t / 1.1) * env(d, .003, .12), .17 * g, (i - 1.5) * .25, verb)
def bass(at, m, d, g=1.0):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + .55 * filt(2 * ((f * t) % 1) - 1, "lowpass", 620) + .25 * np.sin(4 * np.pi * f * t)
    put("bass", at, np.tanh(x * 1.1) * env(d, .006, .05), .42 * g)
def koto(at, m, d=1.2, g=1.0, pan=0.0):
    # Karplus-Strong string
    f = hz(m); D = SR / f - .5; P = int(D); s = D - P; n = int(d * SR)
    ex = np.zeros(n); b = noise(P / SR + .001)[:P]; ex[:P] = b - np.roll(b, max(1, P // 7))
    a = np.zeros(P + 3); a[0] = 1; a[P:P + 3] = -.4985 * np.array([1 - s, 1, s])      # in tune between samples
    x = lfilter([1], a, ex); x = filt(x, "highpass", 180)
    put("lead", at, x / (np.abs(x).max() + 1e-9) * env(d, .001, .15), .30 * g, pan, .32)
def bell(at, m, d=1.0, g=1.0, pan=0.0):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t + 1.8 * np.exp(-t / .12) * np.sin(2 * np.pi * 3.5 * f * t)) * np.exp(-t / .34)
    put("lead", at, x * env(d, .002, .1), .2 * g, pan, .4)
def lead(at, m, d, g=1.0):
    t = tt(d + .06); f = hz(m) * (1 + .004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 4 - .6, 0, 1))
    ph = np.cumsum(f) / SR; x = sum((2 * ((ph * k + o) % 1) - 1) for k, o in ((1, 0), (1.004, .3), (.996, .6)))
    put("lead", at, filt(x, "lowpass", 3400) * env(d + .06, .012, .07), .085 * g, .05, .35)

F, G, Em, Am = [53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]
C, Dm, E7, Gs = [55, 60, 64, 67], [53, 57, 60, 62], [52, 56, 59, 62], [55, 60, 62, 67]
root = {id(F): 41, id(G): 43, id(Em): 40, id(Am): 45, id(C): 36, id(Dm): 38, id(E7): 40, id(Gs): 43}

# the tune, eighth notes over F G Em Am (None = rest, "-" = hold)
TUNE = [[69, None, 72, 74, 76, "-", 74, 72], [74, "-", 71, None, 67, "-", 69, 71],
        [71, None, 74, 76, 79, "-", 76, 74], [72, "-", 69, None, 76, "-", "-", None]]
TUNE2 = [[72, 72, None, 69, 72, "-", 74, 76], [74, 71, None, 67, 74, "-", 76, 79],
         [79, "-", 76, 74, 76, "-", 72, None], [76, 74, 72, None, 69, "-", 72, "-"]]

def play(bar, line, voices, g=1.0, up=0):
    i = 0
    while i < 8:
        n = line[i]; j = i + 1
        while j < 8 and line[j] == "-": j += 1
        if isinstance(n, int):
            at, d = bar * 2 + i * .25, (j - i) * .25
            if "koto" in voices: koto(at, n + up, .9 + d, g, -.15)
            if "bell" in voices: bell(at, n + 12 + up, .9, g * .8, .25)
            if "lead" in voices: lead(at, n + up, d * .92, g)
        i = j

def groove(bar, ch, level=1.0, style="a", fill=False):
    s, r = bar * 2, root[id(ch)]
    for b in {"a": (0, 1.25, 2, 3.25), "b": (0, 1.5, 2, 2.75), "four": (0, 1, 2, 3)}[style]:
        kick(s + b * BEAT, level)
    for b in (1, 3):
        snare(s + b * BEAT, .9 * level); clap(s + b * BEAT, .8 * level)
    for i in range(16):
        if i % 2 == 0: hat(s + i * .125, .95 if i % 4 else .6)
        elif i in (3, 7, 11, 13, 15): hat(s + i * .125, .4, pan=-.3)
    hat(s + 3.5 * BEAT, .7, True)
    for b, d, o in {"a": ((0, .55, 0), (1.25, .3, 0), (2, .45, 12), (2.75, .2, 0), (3.25, .3, 7)), "b": ((0, .4, 0), (.75, .2, 12), (1.5, .4, 0), (2.5, .2, 7), (2.75, .5, 0)), "four": ((.5, .2, 0), (1.5, .2, 0), (2.5, .2, 12), (3.5, .2, 7), (0, .2, 0), (2, .2, 0))}[style]:
        bass(s + b * BEAT, r + o, d, level)
    for b, d in ((0, .34), (.75, .2), (1.5, .34), (2.5, .2), (3, .42)):   # chopped, off the beat
        pad(s + b * BEAT, [m + 12 for m in ch[1:]] + [ch[0]], d, .62 * level, 3000, .008, .08, .25)
    ep(s, ch, 1.9, .8 * level)
    if fill:
        for i in range(6): snare(s + 1.25 + i * .125, .35 + i * .1)

# ---- 0 to 14: something is wrong, then the tape goes back
for i in range(20):                                     # the office clock
    if i * .5 < 9.9: tick(i * .5, .9 if i % 2 else .7, i % 2 == 0)
pad(0, [45, 52, 57], 4.1, .8, 420, 1.2, .3); pad(0, [33], 4.1, .7, 220, .8, .3)
for at, m in ((.5, 76), (1.5, 74), (2.5, 72), (3.25, 71)): koto(at, m, 1.6, .7)
for at in (3, 3.25, 3.5, 3.625, 3.75, 3.875): taiko(at, .25 + (at - 3) * .5, 78)
taiko(4, 1.25); kick(4, 1.0); pad(4, [41, 48, 53, 56, 59], 2.0, 1.1, 1500, .005, .5)
for at in (4.75, 5, 5.5, 5.75): taiko(at, .6, 70)
pad(6, [38, 50, 57, 60], 2.0, .7, 700, .02, .3)
for i, m in enumerate((74, 77, 76, 74, 69, None, 72, None)):
    if m: koto(6 + i * .25, m, .8, .55)
taiko(6, .8); taiko(7, .5)
pad(8, [40, 52], 1.9, .55, 380, .02, .5); taiko(8, 1.0)
for b in (8.5, 8.68, 9.25, 9.43): kick(b, .5, False)     # heartbeat
bell(9.0, 71, 1.2, .5)
for i in range(16): hat(12 + i * .125, .25 + i * .05)
for i in range(8): snare(12 + i * .25, .18 + i * .05)
for i in range(8): snare(13 + i * .125, .4 + i * .06)
for i in range(4): kick(12 + i * .5, .7)
pad(12, [55, 62, 67, 71], 2.0, .8, 2400, 1.6, .03)
t = tt(2.0); put("fx", 12, filt(noise(2.0), "highpass", 1500) * (t / 2) ** 2.4, .2, 0, .2)

# ---- 14 to 32: Rohit is on the project
taiko(12, 1.1); taiko(14, 1.2); 
for i, ch in enumerate((F, G, Em, Am)):
    groove(7 + i, ch, .95, "a", i == 3); play(7 + i, TUNE[i], ("koto", "bell"), .9)
for i, ch in enumerate((F, G, C, Am, Gs)):
    groove(11 + i, ch, 1.0, "b", i == 4)
    if i in (0, 4): play(11 + i, TUNE[i % 4], ("koto", "lead", "bell"), .85)
    else: play(11 + i, TUNE2[i % 4], ("koto",), .6)
# ---- 32 to 36: the question, drums out
ep(32, Dm, 1.9, 1.1); ep(34, G, 1.0, 1.0); pad(32, [m + 12 for m in Dm], 2, .5, 900, .3, .2); pad(34, [m + 12 for m in G], 2, .7, 2200, .8, .05)
for i in range(8): hat(32 + i * .5, .5); 
for i, m in enumerate((62, 65, 69, 74)): bell(33 + i * .5, m + 12, 1.2, .9)
for i in range(8): snare(35 + i * .125, .2 + i * .07)
# ---- 36 to 52: two answers
for i, ch in enumerate((F, G, Em, Am)):
    groove(18 + i, ch, .95, "a", i == 3); play(18 + i, TUNE[i], ("bell",) if i % 2 else ("koto", "bell"), .7)
for i, ch in enumerate((F, G, C, Am)):
    groove(22 + i, ch, .95, "b", i == 3); play(22 + i, TUNE2[i], ("koto",) if i < 2 else ("koto", "lead"), .7)
# ---- 52 to 60: the paperwork fight
for i in range(16): kick(52 + i * .25, .55); hat(52 + i * .125, .6)
for i in range(8): koto(52 + i * .25, (57, 60, 57, 63, 57, 60, 57, 56)[i], .4, .8)
taiko(52, 1.2); taiko(53, .8); taiko(53.5, .8); taiko(53.75, .9); pad(52, [45, 57, 63], 2, .8, 1100, .01, .1)
taiko(54, 1.3)
for i, ch in enumerate((F, G, Am)):
    groove(27 + i, ch, 1.05, "four", i == 2); play(27 + i, (TUNE2[0], TUNE2[1], TUNE[2])[i], ("koto", "lead"), .85)
    for k in range(16): bell(54 + i * 2 + k * .125, ch[k % 4] + 24, .3, .28, (-1) ** k * .5)
# ---- 60 to 80: where he has done it
for i, ch in enumerate((F, G, Em, Am, F, G, C)):
    groove(30 + i, ch, .95, "ab"[i % 2], i == 6); play(30 + i, (TUNE + TUNE2)[i], ("koto",) if i < 4 else ("koto", "bell"), .62)
for i, ch in enumerate((Dm, Em, F)):
    groove(37 + i, ch, 1.05, "four", i == 2); play(37 + i, (TUNE2[0], TUNE[2], TUNE2[2])[i], ("koto", "lead", "bell"), .75)
    for k in range(16): bell(74 + i * 2 + k * .125, ch[k % 4] + 24, .3, .25, (-1) ** k * .5)
# ---- 80 to 92: Friday again, calm this time, then the question
for i, ch in enumerate((F, Em, Dm)):
    ep(80 + i * 2, ch, 1.95, 1.15); pad(80 + i * 2, [m + 12 for m in ch], 2, .42, 900, .25, .3)
    bass(80 + i * 2, root[id(ch)], 1.8, .6)
for at, m in ((80.5, 76), (81.5, 74), (82.5, 72), (83.25, 74), (84, 76), (85, 79)): koto(at, m, 1.8, .75); bell(at, m + 12, 1.2, .4)
for i in range(12): tick(80 + i * .5, .35, i % 2 == 0)
pad(86, [m + 12 for m in Gs], 2, .8, 2400, 1.2, .04); bass(86, 43, 1.9, .7)
for i in range(8): snare(87 + i * .125, .15 + i * .08)
for i in range(4): kick(86 + i * .5, .7)
taiko(88, 1.3); kick(88, 1.1); clap(88, 1.1)
pad(88, [60, 64, 67, 71, 76], 3.6, 1.0, 3200, .005, 2.2); ep(88, [60, 64, 67, 74], 3.6, 1.2); bass(88, 36, 2.6, 1.0)
for i, m in enumerate((72, 76, 79, 83, 84, 88)): bell(88 + i * .125, m, 1.6, .8, (-1) ** i * .4); koto(88 + i * .125, m, 1.6, .5)
for i, m in enumerate((79, 76, 74, 72)): koto(89.5 + i * .5, m, 1.6, .5)

# ---- mix: reverb, the kick pushes the chords and bass down, then glue
ir_t = tt(1.7); ir = np.vstack([filt(rng.normal(0, 1, len(ir_t)), "bandpass", [260, 6500]) * np.exp(-ir_t / .36) for _ in range(2)])
ir[:, :int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
wet = np.vstack([fftconvolve(send[c], ir[c])[:N] for c in range(2)])
duck = np.ones(N); shape = 1 - .62 * np.exp(-tt(.3) / .085)
for at in kicks:
    a = int(at * SR); n = min(len(shape), N - a); duck[a:a + n] = np.minimum(duck[a:a + n], shape[:n])
mix = bus["drums"] + bus["bass"] * duck + bus["chords"] * duck + bus["lead"] * (.35 + .65 * duck) + bus["fx"] + wet * .5 * (.4 + .6 * duck)
mix = np.vstack([filt(c, "highpass", 28) for c in mix])
# 10 to 12: the last six seconds played backwards and squeezed, like a tape
a0, a1, span = int(10 * SR), int(12 * SR), int(6.4 * SR)
src = mix[:, a0 - span:a0][:, ::-1]; pos = (np.linspace(0, 1, a1 - a0) ** 1.35 * (span - 2))
for c in range(2): mix[c, a0:a1] = np.interp(pos, np.arange(span), src[c]) * .75 * env(2, .01, .05) + mix[c, a0:a1] * .25
mix = np.tanh(mix * .95) * .9
fade = np.ones(N); f0 = int(90.6 * SR); f1 = int(END * SR); fade[f0:f1] = np.linspace(1, 0, f1 - f0) ** 1.5; fade[f1:] = 0
import soundfile as sf
sf.write(sys.argv[1], (mix * fade)[:, :END * SR].T, SR, subtype="PCM_24")
