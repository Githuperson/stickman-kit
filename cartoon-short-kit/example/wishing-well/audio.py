"""Music bed + SFX for The Wishing Well. Writes music.wav and sfx.wav ONLY; levels/mix are done by mix.py."""
import numpy as np, wave
SR = 48000
DUR = 757 / 30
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

# ---------- music: gentle music-box / pad, major in the day, minor in the night ----------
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
BPM = 84; beat = 60 / BPM
day = [(60, [60, 64, 67]), (57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62])]   # C Am F G
night = [(57, [57, 60, 64]), (53, [53, 57, 60]), (52, [52, 55, 59]), (57, [57, 60, 64])]  # Am F Em Am
def section(t0, t1, prog, gain, arp=True):
    tt = t0; bar = 0
    while tt < t1 - 0.2:
        root, ch = prog[bar % 4]
        place(music, pad([midi(m) for m in ch], min(beat * 4, t1 - tt)), tt, 0.35 * gain)
        place(music, bell(midi(root - 12), 1.2, 0.3), tt, 0.5 * gain)
        if arp:
            for b in range(8):
                tb = tt + b * beat / 2
                if tb >= t1: break
                place(music, bell(midi(ch[[0, 1, 2, 1, 2, 1, 0, 1][b]] + 12), 0.7), tb, 0.22 * gain)
        bar += 1; tt += beat * 4
section(0.0, F(434), day, 1.0)                 # dusk + morning, village
section(F(434), F(519), night, 0.8, arp=False) # night walk: just pads and a low bell
section(F(519), F(701), night, 1.0)            # the reveal
section(F(701), DUR, day, 1.0)                 # dawn resolves to major
drone = lp_fast(np.sin(2 * np.pi * 55 * np.arange(int((F(700) - F(434)) * SR)) / SR).astype(np.float32), 300)
place(music, drone * np.minimum(1, np.arange(len(drone)) / SR / 1.0), F(434), 0.12)
fi = int(0.6 * SR); music[:fi] *= np.linspace(0, 1, fi)
fo = int(1.2 * SR); music[-fo:] *= np.linspace(1, 0, fo)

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

place(sfx, whoosh(0.5), F(0), 0.35)
for k in range(3): place(sfx, plink(84 + k * 2), F(30) + k * 0.9, 0.35)          # whispered wishes drop in the well
place(sfx, sample("jingles/jingles_PIZZI07.ogg"), F(124), 0.6); place(sfx, sparkle(1.0), F(126), 0.5)   # wishes come true
place(sfx, whoosh(0.6), F(128), 0.5)                                               # morning cut
place(sfx, sample("impactSoft_heavy_000.ogg"), F(222), 0.7); place(sfx, pop(), F(222), 0.6)   # new shoes
place(sfx, sample("cloth3.ogg"), F(226), 0.4)
place(sfx, whoosh(0.4), F(255), 0.4)
place(sfx, sample("impactWood_heavy_001.ogg"), F(259), 0.9); place(sfx, sample("impactPlank_medium_002.ogg"), F(260), 0.6)  # house pops
place(sfx, pop(300), F(259), 0.5); place(sfx, sparkle(0.8), F(262), 0.35)
place(sfx, pop(520), F(322), 0.8); place(sfx, sample("impactSoft_heavy_002.ogg", 0.8), F(324), 0.8)   # cow appears
place(sfx, moo(1.0), F(332), 0.55)
place(sfx, whoosh(0.5), F(372), 0.4)
for k in range(6): place(sfx, sample(f"footstep_grass_00{k % 5}.ogg", 0.92 + 0.04 * (k % 2)), F(440) + k * 0.55, 0.8)   # mayor's night walk
place(sfx, sample("creak1.ogg", 0.85), F(470), 0.55)
place(sfx, whoosh(0.7), F(484), 0.5)                                               # top-down well
place(sfx, sample("metalLatch.ogg"), F(487), 0.7)
place(sfx, sample("creak2.ogg", 0.8), F(490), 0.6); place(sfx, sample("creak3.ogg", 0.9), F(504), 0.5); place(sfx, sample("creak1.ogg", 1.1), F(512), 0.4)  # lantern rope
place(sfx, sample("impactMetal_light_001.ogg", 0.8), F(500), 0.5)                 # lantern clink
place(sfx, echo_drip(2.0), F(500), 0.4)
place(sfx, swell(1.4), F(500), 0.6)
place(sfx, sample("impactSoft_heavy_001.ogg", 0.7), F(519), 0.9); place(sfx, thunk(70, 0.4), F(519), 0.5)   # reveal
place(sfx, sample("bookOpen.ogg"), F(556), 0.7); place(sfx, sample("bookFlip2.ogg"), F(566), 0.6)           # notebook
place(sfx, whoosh(0.5), F(626), 0.4)
place(sfx, sting(), F(632), 0.55); place(sfx, sample("jingles/jingles_HIT15.ogg", 0.7), F(632), 0.5)        # the twist beat
place(sfx, sample("impactBell_heavy_001.ogg", 0.6), F(722), 0.9); place(sfx, thunk(60, 0.5), F(722), 0.6)   # "thirty"
place(sfx, sample("impactBell_heavy_000.ogg", 1.2), F(701), 0.5); place(sfx, chime(), F(701), 0.45)         # dawn

for name, a in (("music", music), ("sfx", sfx)):
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", N / SR)
