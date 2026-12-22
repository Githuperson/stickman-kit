#!/usr/bin/env python3
"""camcheck.py - smooth-camera test run on the story's OWN camera path (no video needed, runs before any render).
Logic and thresholds from WinkLore/ricksclips-style-shorts smooth_camera.py (MIT), fed with exact per-frame camera motion
from the engine instead of optical flow.   usage: python3 camcheck.py work/cam.json [--verbose]    (camcheck.mjs writes cam.json and calls this)
Checks: no stop-go inside a move (reference moves run at near-constant speed and ease out only at the end); no shakes; no sudden zooms (one 1-frame accent allowed);
never dead (longest rest <= 13 f). Hard cuts (shot boundaries) are skipped. Exit 1 on failure."""
import json, sys
import numpy as np
a = sys.argv[1:]
if not a: print(__doc__); sys.exit(2)
D = json.load(open(a[0])); T = np.array(D["T"], float); Z = np.array(D["Z"], float); CUT = np.array(D["cut"], bool); n = len(T)
speed = np.hypot(T[:, 0], T[:, 1]) + np.abs(Z) / 100 * 540
dead = speed < 0.3; runs, i = [], 0
while i < n:
    if dead[i] and not CUT[i]:
        j = i
        while j + 1 < n and dead[j + 1] and not CUT[j + 1]: j += 1
        runs.append((j - i + 1, i + 1)); i = j + 1
    else: i += 1
longest = max(runs) if runs else (0, 0)
shakes = []
for k in range(1, n - 1):
    if CUT[k] or CUT[k + 1]: continue
    v0, v1 = T[k - 1], T[k]
    if float(np.hypot(*(v1 - v0))) > 4.0 and np.dot(v0, v1) < 0 and min(np.hypot(*v0), np.hypot(*v1)) > 1.0: shakes.append(k + 1)
jumps = [k + 1 for k in range(1, n) if abs(Z[k] - Z[k - 1]) > 0.9 and not CUT[k] and not CUT[k - 1]]
accents = [k for k in jumps if k + 1 in jumps and k - 1 not in jumps]
zoom_bad = [k for k in jumps if not any(a_ <= k <= a_ + 2 for a_ in accents[:1])]
sp = speed.copy()
for a_ in accents[:1]: sp[a_ - 1:a_ + 2] = (sp[max(0, a_ - 2)] + sp[min(n - 1, a_ + 1)]) / 2
sp[CUT] = 0                                        # a hard cut is not a camera move
sm = np.convolve(sp, np.ones(9) / 9, mode="same"); moving = (sm > 1.5) & ~CUT; moves, i = [], 0
while i < n:
    if moving[i]:
        j = i
        while j + 1 < n and moving[j + 1]: j += 1
        if j - i >= 8:
            seg = sm[i:j + 1]; top = seg.max(); mid = seg[int(len(seg) * .2):max(int(len(seg) * .8), int(len(seg) * .2) + 1)]
            # the 5-reference study found near-CONSTANT speed inside a move (mean/peak 0.45-0.5), so the old "one bell" rule is replaced by a stop-go test:
            # a move fails when its middle drops below 35 % of its own peak (it stalls and restarts)
            stall = float(mid.min() / top) if top > 0 else 1.0
            moves.append((i + 1, j + 1, 2 if stall < 0.35 else 1))
        i = j + 1
    else: i += 1
multi = [m for m in moves if m[2] > 1]            # stop-go moves
shots = D.get("shots", [])
print(f"{n + 1} frames · still {100 * float((speed < 1.5).mean()):.0f} % (reference 9-17 %) · longest dead rest {longest[0]} f at f{longest[1]} (max 13)")
print("  moves: " + (", ".join(f"f{s}-{e}{' STOP-GO' if p > 1 else ''}" for s, e, p in moves) or "none"))
print(f"  shakes: {len(shakes)} {shakes[:12]} · sudden zooms: {len(zoom_bad)} {zoom_bad[:12]} · accents used: {min(1, len(accents))}")
fails = []
if shakes: fails.append(f"{len(shakes)} shakes")
if zoom_bad: fails.append(f"{len(zoom_bad)} sudden zooms")
if longest[0] > 13: fails.append(f"dead camera for {longest[0]} f from f{longest[1]} (add a slow push, +0.07..0.13 % zoom per frame)")
if multi: fails.append("stop-go moves (speed collapses mid-move): " + ", ".join(f"f{s}-{e}" for s, e, p in multi))
# ---- reference-study check at EXACTLY 5 fps (docs/CAMERA_STUDY.md): per shot kind + rate vs the measured language
print("\nCamera language vs the 5-reference-short study, sampled at 5 fps (one step = 6 frames):")
share = {"push-in": 0.0, "pull-out": 0.0, "pan": 0.0, "hold": 0.0}; tot = 0.0; warns = []
for sid, sa, sb in shots:
    a0, b0 = sa, min(sb, n - 1); fr = np.arange(a0, b0)                     # frame k holds the motion k -> k+1
    if len(fr) < 6: continue
    zs = [Z[i:i + 6] for i in range(a0, b0 - 5, 6)]; ts = [T[i:i + 6] for i in range(a0, b0 - 5, 6)]   # 5 fps steps
    z5 = np.array([((1 + z / 100).prod() - 1) * 100 for z in zs]); p5 = np.array([np.hypot(*t.sum(0)) for t in ts])
    secs = (b0 - a0 + 1) / 30; net = float(((1 + z5 / 100).prod() - 1) * 100); rate = float(z5.mean() * 5); pan = float(np.hypot(*np.sum([t.sum(0) for t in ts], axis=0)))
    kind = "push-in" if net > 4 else "pull-out" if net < -4 else ("pan" if pan > 40 else "hold"); tot += secs
    fw = pan / 1080 / secs
    note = ""
    chain = bool((z5 > 1).any() and (z5 < -1).any())          # push then pull inside one shot: judged per segment, not by the net
    if chain: kind = "push+pull"; share["push-in"] += secs / 2; share["pull-out"] += secs / 2
    elif kind in share: share[kind] += secs
    if kind == "push-in" and not (3 <= rate <= 25): note = f"push {rate:.1f} %/s outside the studied 3-25 %/s"
    elif kind == "pull-out" and not (3 <= -rate <= 25): note = f"pull {-rate:.1f} %/s outside the studied 3-25 %/s"
    elif kind == "pan" and fw > 0.2: note = f"pan {fw:.2f} frame-widths/s is faster than the studied p90 0.145"
    elif kind == "hold": note = "hold: the references push, pull or pan 96 % of the time"
    if note: warns.append(f"{sid}: {note}")
    print(f"  {sid:8s} {secs:4.1f}s  {kind:8s} zoom {rate:+5.1f} %/s  pan {fw:.3f} fw/s")
if tot:
    print("  time share  " + "  ".join(f"{k} {100 * v / tot:.0f} %" for k, v in share.items()) + "   (study: push-in 70, pull-out 17, pan 10, hold 4)")
for w in warns: print("  WARN", w)
print("PASS" if not fails else "FAIL: " + "; ".join(fails)); sys.exit(1 if fails else 0)
