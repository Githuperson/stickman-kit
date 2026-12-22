#!/usr/bin/env python3
"""Generates the original cartoon + ambience SFX set (our own synthesis, CC0) into lib/sfx/cartoon/ and lib/sfx/ambience/.
   python3 tools/make_cartoon_sfx.py [outdir=lib/sfx]      needs numpy + ffmpeg. Deterministic (fixed seeds). ~85 files, ~2 MB."""
import os, subprocess, sys
import numpy as np
SR = 44100; OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib", "sfx")
rng = np.random.default_rng(7)
t_ = lambda d: np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=None, k=3.0):
    t = np.arange(n) / SR; r = r or (n / SR - a); e = np.minimum(t / max(a, 1e-4), 1) * np.exp(-k * np.maximum(t - a, 0) / max(r, 1e-3)); return e
def sweep(f0, f1, d, curve=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(SR * d))
def fast_lp(x, fc, o=2):
    # FFT brick filter, smooth edge: fast and fine for SFX
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** (2 * o)); return np.fft.irfft(X, len(x))
def fast_hp(x, fc, o=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = (f / fc) ** (2 * o); X *= g / (1 + g); return np.fft.irfft(X, len(x))
def band(x, lo, hi): return fast_lp(fast_hp(x, lo), hi)
def P(*xs): return mix(*[(x, 0) for x in xs])
def norm(x, peak=0.9): x = x - x.mean(); return (x / max(1e-6, np.abs(x).max()) * peak).astype(np.float32)
def sq(f, d, duty=0.5):
    t = t_(d); ph = (np.cumsum(np.broadcast_to(f, t.shape)) / SR) % 1; return np.where(ph < duty, 1.0, -1.0)
def saw(f, d):
    t = t_(d); ph = (np.cumsum(np.broadcast_to(f, t.shape)) / SR) % 1; return 2 * ph - 1
def cat(*xs): return np.concatenate(xs)
def mix(*pairs):
    n = max(int(o * SR) + len(x) for x, o in pairs); y = np.zeros(n)
    for x, o in pairs: i = int(o * SR); y[i:i + len(x)] += x
    return y
def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "4", path], input=pcm, check=True)

C = os.path.join(OUT, "cartoon"); A = os.path.join(OUT, "ambience"); S = {}
def add(name, x): S[name] = norm(x)
# --- boings, springs, slides
for i, (f, d) in enumerate([(220, .55), (330, .45), (150, .7)]):
    t = t_(d); wob = f * (1 + 0.5 * np.exp(-6 * t) * np.sin(2 * np.pi * 14 * t)); add(f"boing_{i}", np.sin(2 * np.pi * np.cumsum(wob) / SR) * env(len(t), .004, d, 4) + 0.3 * np.sin(4 * np.pi * np.cumsum(wob) / SR) * env(len(t), .004, d * .6, 4))
add("boing_double", cat(S["boing_0"] * .8, S["boing_1"] * .6))
add("spring", np.sin(2 * np.pi * np.cumsum(180 + 120 * np.abs(np.sin(2 * np.pi * 9 * t_(.7)))) / SR) * env(int(SR * .7), .003, .6, 3))
add("slide_whistle_up", sweep(380, 1900, .7, 1.6) * env(int(SR * .7), .02, .7, 1.0) + .2 * sweep(760, 3800, .7, 1.6) * env(int(SR * .7), .02, .5, 2))
add("slide_whistle_down", sweep(1900, 300, .8, .7) * env(int(SR * .8), .01, .8, 1.5))
add("fall_whistle", cat(sweep(2200, 260, 1.4, .6) * env(int(SR * 1.4), .02, 1.4, 1.0), np.zeros(int(SR * .02))))
add("zip_up", band(noise(.35), 600, 6000) * (0.3 + 0.7 * t_(.35) / .35) + .5 * sweep(300, 2500, .35, 2) * env(int(SR * .35), .01, .35, 1.0))
add("zip_down", band(noise(.35), 600, 6000) * (1 - 0.7 * t_(.35) / .35) + .5 * sweep(2500, 300, .35, .5) * env(int(SR * .35), .01, .35, 1.5))
add("rubber_stretch", np.sin(2 * np.pi * np.cumsum(90 + 260 * t_(.6) / .6 + 14 * np.sin(2 * np.pi * 30 * t_(.6))) / SR) * env(int(SR * .6), .05, .6, 1.2))
add("rubber_snap", cat(sweep(900, 180, .09, .5) * env(int(SR * .09), .001, .09, 3), noise(.03) * .4 * env(int(SR * .03), .0005, .03, 5)))
# --- hits
add("bonk", mix((sweep(260, 90, .25, .4) * env(int(SR * .25), .001, .25, 5), 0), (band(noise(.05), 800, 3000) * env(int(SR * .05), .0005, .05, 5), 0)))
add("bonk_hollow", mix((sweep(520, 330, .35, .3) * env(int(SR * .35), .001, .3, 5), 0), (sweep(1040, 700, .2, .3) * .3 * env(int(SR * .2), .001, .2, 6), 0)))
add("slap", P(band(noise(.12), 1500, 7000) * env(int(SR * .12), .0005, .08, 6), .3 * sweep(300, 120, .1, .5) * env(int(SR * .1), .001, .1, 5)))
add("punch_cartoon", mix((sweep(180, 55, .25, .35) * env(int(SR * .25), .001, .25, 4), 0), (fast_lp(noise(.09), 2500) * env(int(SR * .09), .0005, .09, 6), 0)))
add("thud_big", mix((sweep(110, 38, .5, .5) * env(int(SR * .5), .001, .5, 4), 0), (fast_lp(noise(.2), 400) * env(int(SR * .2), .001, .2, 5) * .6, 0)))
add("splat", mix((fast_lp(noise(.35), 2200) * env(int(SR * .35), .002, .3, 4), 0), (sweep(300, 70, .22, .6) * env(int(SR * .22), .001, .2, 4) * .8, 0), (band(noise(.15), 2000, 7000) * env(int(SR * .15), .002, .12, 6) * .4, .02)))
add("splat_wet", cat(S["splat"] * .9, band(noise(.2), 400, 3000) * env(int(SR * .2), .01, .2, 4) * .3))
add("crash_pile", mix(*[(band(noise(.25), 900 + 250 * i, 6000) * env(int(SR * .25), .001, .2, 5) * (1 - .06 * i), .09 * i + rng.uniform(0, .04)) for i in range(9)]))
add("cymbal_crash", fast_hp(noise(1.6), 3000) * env(int(SR * 1.6), .001, 1.4, 2.5))
add("rimshot", cat(band(noise(.1), 800, 5000) * env(int(SR * .1), .0005, .08, 6) + .6 * sweep(200, 140, .1, .5) * env(int(SR * .1), .001, .1, 4), np.zeros(int(SR * .08)), band(noise(.1), 800, 5000) * env(int(SR * .1), .0005, .08, 6), np.zeros(int(SR * .06)), fast_hp(noise(.5), 3000) * env(int(SR * .5), .001, .45, 3) * .7))
d = np.zeros(int(SR * 2.0)); k = 0.0; i = 0
while k < 1.9:
    h = band(noise(.06), 250, 4000) * env(int(SR * .06), .0005, .05, 5) * (0.5 + 0.5 * k / 1.9); j = int(k * SR); d[j:j + len(h)] += h[:len(d) - j]; k += 0.075 - 0.045 * k / 1.9
add("drum_roll", d)
add("tom_hit", sweep(190, 80, .35, .4) * env(int(SR * .35), .001, .3, 4))
# --- pops, bubbles, UI-ish cartoon
for i, f in enumerate([420, 560, 760]): add(f"pop_{i}", sweep(f * 1.8, f * .6, .08, .4) * env(int(SR * .08), .0005, .06, 5))
add("cork_pop", mix((sweep(900, 200, .09, .35) * env(int(SR * .09), .0005, .07, 5), 0), (band(noise(.04), 1200, 5000) * env(int(SR * .04), .0005, .03, 6) * .5, 0), (sweep(300, 220, .25, 1) * .35 * env(int(SR * .25), .002, .2, 4), .05)))
add("bloop", sweep(260, 880, .16, 1.0) * env(int(SR * .16), .003, .16, 3))
add("bloop_down", sweep(900, 220, .18, .6) * env(int(SR * .18), .003, .18, 3))
b = np.zeros(int(SR * .9))
for i in range(8):
    x = sweep(300 + 500 * rng.random(), 900 + 800 * rng.random(), .07, 1) * env(int(SR * .07), .002, .06, 4); j = int(SR * (.09 * i + rng.uniform(0, .04))); b[j:j + len(x)] += x
add("bubbles", b)
add("squeak_0", sweep(1300, 1900, .09, .8) * env(int(SR * .09), .004, .09, 3)); add("squeak_1", cat(sweep(1100, 1700, .06, 1) * env(int(SR * .06), .003, .06, 3), sweep(1700, 1250, .08, 1) * env(int(SR * .08), .003, .08, 3)))
add("squeak_toy", sq(sweep(900, 1500, .12, 1) * 0 + (900 + 600 * t_(.12) / .12), .12, .35) * env(int(SR * .12), .002, .12, 3) * .6)
add("honk", band(sq(190, .35, .45) + .5 * sq(380, .35, .4), 200, 2500) * env(int(SR * .35), .01, .35, 1.8))
add("clown_horn", cat(band(sq(260, .16, .4), 200, 3000) * env(int(SR * .16), .005, .16, 2), band(sq(340, .26, .4), 200, 3000) * env(int(SR * .26), .005, .26, 2)))
add("kazoo", band(saw(300 + 25 * np.sin(2 * np.pi * 7 * t_(.5)), .5), 300, 3500) * env(int(SR * .5), .02, .5, 2))
add("ding", np.sin(2 * np.pi * 1318 * t_(1.2)) * env(int(SR * 1.2), .001, 1.0, 3.5) + .4 * np.sin(2 * np.pi * 2637 * t_(1.2)) * env(int(SR * 1.2), .001, .5, 4))
add("ding_double", cat(S["ding"][:int(SR * .3)], S["ding"] * .8))
add("cash_register", mix((band(noise(.15), 1500, 8000) * env(int(SR * .15), .0005, .1, 5) * .6, 0), (S["ding"][:int(SR * 1.0)] * .8, .12)))
add("tada", mix(*[(np.sin(2 * np.pi * f * t_(.9)) * env(int(SR * .9), .005, .8, 3) + .3 * sq(f, .9) * env(int(SR * .9), .005, .7, 3) * .5, o) for f, o in ((523, 0), (659, .09), (784, .18), (1047, .3))]))
add("sad_trombone", cat(*[band(saw(f * (1 + .03 * np.sin(2 * np.pi * 6 * t_(d))), d), 150, 1600) * env(int(SR * d), .03, d, 1.2) for f, d in ((233, .5), (220, .5), (208, .5), (196, 1.1))]))
add("wah_wah", band(saw(180 * np.exp(-1.2 * t_(1.0)), 1.0), 150, 1200) * env(int(SR * 1.0), .05, 1.0, 1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t_(1.0))))
add("record_scratch", band(noise(.45), 300, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t_(.45) ** 1.5)) * env(int(SR * .45), .002, .45, 2) + .4 * sweep(900, 250, .45, 1) * env(int(SR * .45), .002, .4, 2))
add("cuckoo", cat(sweep(950, 780, .22, 1) * env(int(SR * .22), .01, .22, 2), np.zeros(int(SR * .05)), sweep(780, 640, .3, 1) * env(int(SR * .3), .01, .3, 2)))
add("gulp", sweep(220, 110, .18, .5) * env(int(SR * .18), .003, .18, 3) * (0.7 + 0.3 * np.sin(2 * np.pi * 25 * t_(.18))))
add("gasp", band(noise(.35), 900, 5000) * np.sin(np.pi * t_(.35) / .35) ** 1.5)
add("sigh", band(noise(.9), 500, 3500) * np.sin(np.pi * t_(.9) / .9) ** 2 * .6)
add("snore", cat(band(noise(.9), 80, 700) * np.sin(np.pi * t_(.9) / .9) ** 1.2 * (1 + .6 * np.sin(2 * np.pi * 28 * t_(.9))), band(noise(.8), 80, 300) * np.sin(np.pi * t_(.8) / .8) * .3))
add("sneeze", cat(band(noise(.3), 1500, 7000) * np.linspace(0, 1, int(SR * .3)) ** 2 * .5, band(noise(.2), 900, 6000) * env(int(SR * .2), .001, .15, 5)))
add("stomp", mix((sweep(120, 45, .3, .5) * env(int(SR * .3), .001, .3, 4), 0), (fast_lp(noise(.12), 900) * env(int(SR * .12), .001, .1, 6) * .7, 0)))
t = np.zeros(int(SR * 1.2))
for i in range(5): x = band(noise(.04), 600, 4500) * env(int(SR * .04), .0005, .035, 6) * (.7 if i % 2 else 1); j = int(SR * .22 * i); t[j:j + len(x)] += x
add("tiptoe", t)
r = np.zeros(int(SR * 1.0))
for i in range(14): x = band(noise(.05), 400, 4000) * env(int(SR * .05), .0005, .04, 6); j = int(SR * .07 * i); r[j:j + len(x)] += x
add("run_cartoon", r)
add("whoosh_short", band(noise(.3), 400, 5000) * np.sin(np.pi * t_(.3) / .3) ** 2)
add("whoosh_long", band(noise(.9), 300, 4500) * np.sin(np.pi * t_(.9) / .9) ** 2)
add("whoosh_up", fast_lp(noise(.6), 5000) * np.linspace(.1, 1, int(SR * .6)) ** 2 * np.linspace(1, 0, int(SR * .6)) ** .3)
add("whoosh_down", fast_lp(noise(.6), 5000) * np.linspace(1, .05, int(SR * .6)) ** 2)
add("swish_blade", band(noise(.25), 2500, 9000) * np.sin(np.pi * t_(.25) / .25) ** 3)
sp = np.zeros(int(SR * .8))
for i in range(10): x = np.sin(2 * np.pi * (900 + 230 * i) * t_(.25)) * env(int(SR * .25), .001, .2, 6) * .6; j = int(SR * .045 * i); sp[j:j + len(x)] += x
add("sparkle_up", sp)
add("sparkle_down", sp[::-1].copy() * np.linspace(.2, 1, len(sp)))
add("power_up", sq(300 * 2 ** (np.floor(t_(.5) * 12) / 12 * 1.0 / 1.0 * .75), .5, .5) * env(int(SR * .5), .005, .5, 1.5) * .6)
add("power_down", sq(700 * 2 ** (-np.floor(t_(.5) * 12) / 12 * .75), .5, .5) * env(int(SR * .5), .005, .5, 1.5) * .6)
rt = np.zeros(int(SR * .8))
for i in range(22): x = band(noise(.015), 1500, 6000) * env(int(SR * .015), .0003, .012, 6); j = int(SR * (.03 + .015 * (i / 22)) * i * .9); rt[j:j + len(x)] += x[:max(0, len(rt) - j)]
add("ratchet", rt)
add("camera_shutter", cat(band(noise(.02), 2000, 8000) * env(int(SR * .02), .0003, .015, 6), np.zeros(int(SR * .04)), band(noise(.03), 1500, 7000) * env(int(SR * .03), .0003, .02, 6)))
add("stamp_thunk", mix((sweep(150, 60, .2, .5) * env(int(SR * .2), .001, .18, 5), 0), (band(noise(.04), 500, 2500) * env(int(SR * .04), .0005, .03, 6) * .8, 0)))
add("tick", band(noise(.01), 2000, 7000) * env(int(SR * .01), .0002, .008, 5)); add("tock", sweep(900, 500, .04, .4) * env(int(SR * .04), .0005, .04, 5))
add("tick_tock", cat(S["tick"], np.zeros(int(SR * .45)), S["tock"] * .8, np.zeros(int(SR * .45))))
add("alarm_bell", sum(np.sin(2 * np.pi * 1760 * t_(.9)) * (np.sin(2 * np.pi * 14 * t_(.9)) > 0) * env(int(SR * .9), .002, .9, 1.0) for _ in range(1)))
add("gong", sum(np.sin(2 * np.pi * f * t_(3.0)) * env(int(SR * 3.0), .002, 2.6, 2.2) * a for f, a in ((110, 1), (166, .6), (231, .5), (371, .3), (503, .2))))
add("bell_church", sum(np.sin(2 * np.pi * f * t_(2.5)) * env(int(SR * 2.5), .001, 2.2, 2.5) * a for f, a in ((440, 1), (880, .5), (1320, .35), (1500, .25))))
add("fart_whoopee", band(saw(95 + 25 * np.sin(2 * np.pi * 11 * t_(.5)) * np.exp(-2 * t_(.5)), .5), 70, 900) * env(int(SR * .5), .01, .5, 1.5))
add("hiccup", cat(sweep(300, 600, .05, 1) * env(int(SR * .05), .002, .05, 4), np.zeros(int(SR * .02)), sweep(280, 150, .12, .5) * env(int(SR * .12), .002, .12, 4)))
h = np.zeros(int(SR * 1.0))
for o, a in ((0, 1), (.16, .7)): x = sweep(75, 45, .12, .5) * env(int(SR * .12), .002, .12, 4) * a; j = int(SR * o); h[j:j + len(x)] += x
add("heartbeat", h)
add("clap_cartoon", band(noise(.12), 800, 7000) * env(int(SR * .12), .0005, .08, 6))
add("applause", band(sum(noise(2.5) * np.abs(noise(2.5)) ** 3 for _ in range(1)), 1500, 8000) * (0.3 + 0.7 * np.abs(fast_lp(noise(2.5), 30))) * np.sin(np.pi * np.linspace(0, 1, int(SR * 2.5))) ** .5)
add("laugh_track_murmur", band(noise(2.0), 300, 2500) * (0.4 + 0.6 * np.abs(fast_lp(noise(2.0), 12))) * np.sin(np.pi * np.linspace(0, 1, int(SR * 2.0))) ** .7)
for n, x in S.items(): write(os.path.join(C, n + ".ogg"), x)

# --- ambience beds (loopable, 8 s, fade ends)
def loop(x): f = int(SR * .4); x = x.copy(); x[:f] = x[:f] * np.linspace(0, 1, f) + x[-f:] * np.linspace(1, 0, f); return x[:-f]
d = 8.4; n = int(SR * d); amb = {}
amb["wind_soft"] = fast_lp(noise(d), 700) * (0.6 + 0.4 * fast_lp(noise(d), 0.5) / max(1e-6, np.abs(fast_lp(noise(d), 0.5)).max()))
amb["wind_howl"] = band(noise(d), 300, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * .35 * t_(d))) + .5 * band(noise(d), 700, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * .23 * t_(d) + 1))
amb["rain"] = band(noise(d), 1200, 9000) * 0.8 + fast_lp(noise(d), 400) * .3
amb["river"] = band(noise(d), 300, 3500) * (0.7 + 0.3 * np.abs(fast_lp(noise(d), 6)) / 0.3)
amb["ocean_waves"] = fast_lp(noise(d), 1200) * (0.35 + 0.65 * np.sin(np.pi * ((t_(d) % 4.2) / 4.2)) ** 2)
amb["crowd_murmur"] = band(noise(d), 200, 2200) * (0.5 + 0.5 * np.abs(fast_lp(noise(d), 9)) / 0.3)
amb["town_hum"] = fast_lp(noise(d), 500) * .35 + band(noise(d), 200, 1600) * (0.2 + 0.2 * np.abs(fast_lp(noise(d), 4)) / 0.3)
amb["night_hush"] = fast_lp(noise(d), 250) * .25
cr = np.zeros(n)
for k in range(46):
    j = int(SR * rng.uniform(0, d - .2)); x = np.sin(2 * np.pi * 4300 * t_(.12)) * (np.sin(2 * np.pi * 70 * t_(.12)) > 0) * env(int(SR * .12), .003, .1, 4) * .5; cr[j:j + len(x)] += x[:n - j]
amb["crickets_night"] = cr + fast_lp(noise(d), 250) * .06
fc = fast_lp(noise(d), 300) * .06
for k in range(150):
    j = int(SR * rng.uniform(0, d - .1)); dd = .02 + rng.uniform(0, .04); x = band(noise(dd), 800, 7000) * env(int(SR * dd), .0003, .02, 5) * rng.uniform(.3, 1); x = x[:n - j]; fc[j:j + len(x)] += x
amb["fire_crackle"] = fc
bd = np.zeros(n)
for k in range(30):
    j = int(SR * rng.uniform(0, d - .5)); f0 = rng.uniform(2200, 4200); dd = rng.uniform(.06, .14); x = sweep(f0, f0 * rng.uniform(.8, 1.3), dd, 1) * env(int(SR * dd) , .005, .1, 3)[:int(SR * dd)] * rng.uniform(.3, .8); x = x[:n - j]; bd[j:j + len(x)] += x
amb["birds_day"] = bd + fast_lp(noise(d), 600) * .04
th = fast_lp(noise(d), 160) * (np.exp(-t_(d) * .6) * (1 + 3 * (np.sin(2 * np.pi * 1.7 * t_(d)) > .8)))
amb["thunder_rumble"] = th
amb["machine_hum"] = np.sin(2 * np.pi * 55 * t_(d)) * .5 + np.sin(2 * np.pi * 110 * t_(d)) * .25 + fast_lp(noise(d), 300) * .1
for k, x in amb.items(): write(os.path.join(A, k + ".ogg"), loop(norm(x, .8)))
print(len(S), "cartoon +", len(amb), "ambience written to", os.path.abspath(OUT))
