"""Music bed + SFX for The Men Who Advertised for Wives. Writes music.wav and sfx.wav ONLY; levels/mix are done by mix.py."""
import numpy as np, wave
SR = 48000
DUR = 1304 / 30
N = int(DUR * SR)
rng = np.random.default_rng(11)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def lp_fast(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / c) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)
def hp_fast(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / c) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: buf[i:j] += sig[: j - i] * gain
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
F = lambda f: f / 30
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)

# ---------- music: lonely music-box opening, then a jaunty plucked western groove ----------
music = np.zeros(N, np.float32)
def bell(f, dur=0.9, br=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((br ** k) * np.sin(2 * np.pi * f * (k + 1) * t * (1 + 0.0007 * k)) for k in range(5))
    return (s * np.minimum(1, t / 0.004) * np.exp(-t * 3.2)).astype(np.float32)
def pad(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs: s += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 1)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8).clip(0)
    return lp_fast((s * a / len(fs)).astype(np.float32), 900)
def pluck(f, dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t + 0.3 * k) / k ** 1.2 * np.exp(-t * (6 + k * 5)) for k in range(1, 8))
    return (s * np.minimum(1, t / 0.002)).astype(np.float32)
def shaker(d=0.07):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 5000) * np.exp(-t * 55) * 0.5).astype(np.float32)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
# 0 - 7.1 s: sparse music box in E minor, the lonely man
BPMl = 66; bl = 60 / BPMl; tt = 0.0; prog = [(52, [52, 55, 59]), (48, [48, 52, 55]), (45, [45, 48, 52]), (47, [47, 51, 54])]
bar = 0
while tt < F(206):
    root, ch = prog[bar % 4]
    place(music, pad([midi(m) for m in ch], min(bl * 4, F(206) - tt)), tt, 0.35)
    place(music, bell(midi(root - 12), 1.4, 0.3), tt, 0.5)
    for b in range(4):
        tb = tt + b * bl
        if tb < F(206): place(music, bell(midi(ch[[0, 2, 1, 2][b]] + 12), 0.9), tb, 0.30)
    bar += 1; tt += bl * 4
# 7.1 s - end: G major hoedown pluck: G C D G, walking bass, off-beat chops, shaker
BPM = 112; beat = 60 / BPM; t0 = F(206)
chords = [(43, [55, 59, 62]), (48, [48, 52, 55]), (50, [50, 54, 57]), (43, [55, 59, 62])]
tb = t0; k = 0
while tb < DUR - 0.05:
    root, ch = chords[(k // 2) % 4] if False else chords[(k // 4) % 4]
    j = k % 4
    place(music, pluck(midi(root if j % 2 == 0 else root + 7), 0.45), tb, 0.55)                       # bass on 1 and 3 (root), 2 and 4 (fifth)
    for sub in (0.5, ):                                                                         # off-beat chop
        for m in ch: place(music, pluck(midi(m + 12), 0.28), tb + beat * sub, 0.17)
    place(music, shaker(), tb, 0.5); place(music, shaker(0.05), tb + beat * 0.5, 0.3)
    mel = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12][j]
    place(music, pluck(midi(mel + 12), 0.4), tb, 0.22)
    tb += beat; k += 1
fi = int(0.5 * SR); music[:fi] *= np.linspace(0, 1, fi)
fo = int(0.9 * SR); music[-fo:] *= np.linspace(1, 0, fo)

# ---------- sfx ----------
sfx = np.zeros(N, np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1800) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def pop(f0=420, d=0.22):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f0 + 500 * np.exp(-t * 30)) * t) * np.exp(-t * 16)).astype(np.float32)
def sparkle(d=0.9):
    s = np.zeros(int(d * SR), np.float32)
    for k, m in enumerate([84, 88, 91, 96]):
        g = bell(midi(m), 0.6, 0.2); i = int(k * 0.07 * SR); s[i:i + len(g)] += g[: len(s) - i] * 0.6
    return s
def plink(m=88): return bell(midi(m), 0.8, 0.25)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def moo(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    f = 110 - 25 * t / d + 6 * np.sin(2 * np.pi * 5 * t)
    s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3))
    return lp_fast((s * np.sin(np.pi * t / d) ** 0.7).astype(np.float32), 900) * 0.8
def steps(n, gap=0.5):
    s = np.zeros(int((n + 1) * gap * SR), np.float32)
    for k in range(n):
        g = lp_fast(noise(0.12), 700) * np.exp(-np.arange(int(0.12 * SR)) / SR * 40); i = int(k * gap * SR); s[i:i + len(g)] += g * 0.9
    return s
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    rate = f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d)); ph = np.cumsum(rate) / SR
    p = (np.mod(ph, 1) < 0.08).astype(np.float32)
    return hp_fast(lp_fast(p * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d), 200) * 2.5
def echo_drip(d=2.0):
    s = np.zeros(int(d * SR), np.float32)
    for k, g in enumerate([1, .5, .28, .15]):
        b = bell(midi(79), 0.5, 0.1) * g; i = int(k * 0.33 * SR); s[i:i + len(b)] += b[: len(s) - i]
    return s
def swell(d=1.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 700) * (t / d) ** 2 * 1.4).astype(np.float32)
def sting(d=2.4):
    n = int(d * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 1.4)
    ch = sum(np.sin(2 * np.pi * midi(m) * t) for m in (57, 60, 64, 69)) * np.exp(-t * 1.6) * 0.25
    return lp_fast((low * 1.1 + ch).astype(np.float32), 1500)
def chime(d=2.4):
    s = np.zeros(int(d * SR), np.float32)
    for k, m in enumerate([72, 76, 79, 84]):
        b = bell(midi(m), 1.6, 0.3); i = int(k * 0.11 * SR); s[i:i + len(b)] += b[: len(s) - i]
    return s * 0.8
def cartoon_page(d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2500) * np.exp(-t * 14) * 0.8).astype(np.float32)

# ---------- real recorded samples (Kenney CC0, web/lib/sfx) ----------
import subprocess, os
SFX_DIR = os.environ.get("SFX_DIR", "web/lib/sfx")
_cache = {}
def sample(name, pitch=1.0, peak=1.0):
    """Decode an ogg (path relative to SFX_DIR), peak-normalise, resample by `pitch` (0.7 = lower/slower, 1.3 = higher/faster)."""
    k = (name, pitch)
    if k not in _cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{SFX_DIR}/{name}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).copy(); x /= max(1e-6, np.abs(x).max())
        if pitch != 1.0: x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x).astype(np.float32)
        _cache[k] = x
    return _cache[k] * peak

def wah(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    f = np.where(t < d * 0.45, 330, 262) * (1 - 0.06 * np.sin(2 * np.pi * 6 * t)); ph = np.cumsum(f) / SR
    return lp_fast((np.mod(ph, 1) * 2 - 1).astype(np.float32), 900) * np.sin(np.pi * np.minimum(1, t / d)) * 0.6
def wind(d=2.0):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 600) * np.sin(np.pi * t / d) ** 2 * 0.8).astype(np.float32)
def scratch(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t)) * np.sin(np.pi * t / d) * 0.5).astype(np.float32)

# --- 0-205 cabin: crumpled paper, the ad lands
for i in range(9): place(sfx, sample("bookFlip%d.ogg" % (1 + i % 3), 1.3 + 0.05 * (i % 3)), F(6 + i * 14), 0.5)
place(sfx, scratch(0.7), F(100), 0.4); place(sfx, sample("handleSmallLeather.ogg"), F(110), 0.4)
place(sfx, whoosh(0.4), F(116), 0.5); place(sfx, sample("impactSoft_heavy_000.ogg"), F(120), 0.9); place(sfx, pop(380), F(120), 0.5); place(sfx, sparkle(1.0), F(124), 0.4)
place(sfx, wah(1.0), F(176), 0.35)                                                            # sad "marry you"
# --- 206 town (cut): happy chime + steps
place(sfx, whoosh(0.5), F(204), 0.5); place(sfx, sample("jingles/jingles_PIZZI07.ogg"), F(207), 0.55)
for k in range(10): place(sfx, sample("footstep_concrete_00%d.ogg" % (k % 5), 0.9 + 0.05 * (k % 2)), F(228) + k * 0.45, 0.35)
place(sfx, sample("handleCoins.ogg"), F(290), 0.4)
# --- 311 trail march
place(sfx, whoosh(0.5), F(309), 0.45)
for k in range(24): place(sfx, sample("footstep_grass_00%d.ogg" % (k % 5), 0.9 + 0.05 * (k % 2)), F(316) + k * 0.36, 0.3)
for k in range(8): place(sfx, sample("impactWood_light_00%d.ogg" % (k % 5), 0.7), F(318) + k * 0.55, 0.3)
place(sfx, sample("creak1.ogg", 0.8), F(335), 0.4); place(sfx, sample("creak2.ogg", 0.9), F(380), 0.35)
place(sfx, sample("handleCoins.ogg"), F(402), 0.8); place(sfx, sample("handleCoins2.ogg", 1.1), F(409), 0.7); place(sfx, sparkle(1.0), F(404), 0.55)    # gold!
place(sfx, sample("impactMining_001.ogg"), F(418), 0.5)
# --- 448 land / fresh start
place(sfx, whoosh(0.8), F(446), 0.45); place(sfx, chime(), F(452), 0.55)
# --- 476 ratio: HUGE
place(sfx, whoosh(0.5), F(474), 0.5); place(sfx, sample("impactBell_heavy_001.ogg", 0.7), F(497), 0.9); place(sfx, thunk(62, 0.5), F(497), 0.6)
place(sfx, sample("jingles/jingles_HIT15.ogg", 0.8), F(499), 0.5)
# --- 625 reject
place(sfx, pop(420), F(640), 0.45); place(sfx, wind(2.4), F(652), 0.5)
place(sfx, sample("impactSoft_medium_001.ogg", 0.8), F(690), 0.6); place(sfx, wah(1.1), F(694), 0.5)
for k in range(8): place(sfx, sample("footstep_concrete_00%d.ogg" % (k % 5)), F(694) + k * 0.4, 0.3)
# --- 716 press: "Their solution?" -> "Newspaper marriage adverts!"
place(sfx, whoosh(0.5), F(714), 0.5); place(sfx, sample("doorClose_000.ogg" if False else "metalLatch.ogg"), F(722), 0.5)
place(sfx, sample("impactWood_heavy_001.ogg", 0.8), F(749), 0.9); place(sfx, pop(300), F(749), 0.5)
place(sfx, sample("creak3.ogg", 0.7), F(756), 0.5); place(sfx, sample("impactMetal_heavy_001.ogg", 0.7), F(768), 0.9); place(sfx, thunk(70, 0.35), F(768), 0.5)
for i in range(6): place(sfx, sample("bookFlip%d.ogg" % (1 + i % 3), 1.1), F(760 + i * 8), 0.5)
place(sfx, sample("jingles/jingles_PIZZI07.ogg", 1.1), F(772), 0.5); place(sfx, sparkle(1.0), F(775), 0.4)
# --- 816 write: describing
place(sfx, whoosh(0.4), F(814), 0.4); place(sfx, scratch(1.4), F(820), 0.5)
place(sfx, sample("impactMetal_light_001.ogg", 1.1), F(870), 0.7); place(sfx, pop(520), F(870), 0.4)      # pickaxe
place(sfx, sample("impactPlank_medium_002.ogg"), F(903), 0.7); place(sfx, pop(360), F(903), 0.4)           # land
place(sfx, plink(91), F(926), 0.5); place(sfx, sparkle(0.9), F(928), 0.45)                                   # kind of wife
# --- 981 reply
place(sfx, whoosh(0.5), F(979), 0.45); place(sfx, scratch(0.9), F(984), 0.4)
for i in range(5): place(sfx, whoosh(0.3), F(996 + i * 9), 0.35); place(sfx, sample("cloth%d.ogg" % (1 + i % 4), 1.2), F(996 + i * 9), 0.35)
place(sfx, pop(440), F(1030), 0.5); place(sfx, sparkle(0.8), F(1032), 0.4)
# --- 1056 mail
place(sfx, whoosh(0.6), F(1054), 0.55)
for k in range(10): place(sfx, sample("impactWood_light_00%d.ogg" % (k % 5), 0.8 + 0.1 * (k % 2)), F(1058) + k * 0.12, 0.4)
place(sfx, sample("impactSoft_medium_000.ogg"), F(1070), 0.4)
# --- 1094 wedding
place(sfx, whoosh(0.5), F(1092), 0.45)
for k in range(4): place(sfx, sample("footstep_grass_00%d.ogg" % k), F(1098) + k * 0.4, 0.3)
place(sfx, sample("impactBell_heavy_000.ogg", 1.1), F(1142), 0.8); place(sfx, chime(), F(1142), 0.55)
place(sfx, pop(520), F(1160), 0.5); place(sfx, sparkle(1.2), F(1162), 0.55)
# --- 1186 swipe
place(sfx, whoosh(0.4), F(1184), 0.5); place(sfx, sample("impactSoft_heavy_000.ogg"), F(1190), 0.6); place(sfx, pop(360), F(1190), 0.4)
place(sfx, sample("jingles/jingles_PIZZI07.ogg", 1.2), F(1196), 0.4)
for k in range(5):
    place(sfx, whoosh(0.18), F(1246 + k * 10), 0.35)
    place(sfx, pop(560 if k % 2 == 0 else 300), F(1248 + k * 10), 0.4)
place(sfx, whoosh(0.7), F(1286), 0.5)
place(sfx, sample("impactBell_heavy_001.ogg", 1.0), F(1294), 0.9); place(sfx, thunk(70, 0.4), F(1294), 0.5); place(sfx, chime(), F(1294), 0.7); place(sfx, sparkle(1.2), F(1296), 0.6)

for name, a in (("music", music), ("sfx", sfx)):
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", N / SR)
