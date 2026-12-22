#!/usr/bin/env python3
"""camcheck.py - smooth-camera test run on the story's OWN camera path (no video needed, runs before any render).
Logic and thresholds from WinkLore/ricksclips-style-shorts smooth_camera.py (MIT), fed with exact per-frame camera motion
from the engine instead of optical flow.   usage: python3 camcheck.py work/cam.json [--verbose]    (camcheck.mjs writes cam.json and calls this)
Checks: every camera move is ONE bell (speeds up, peaks once, slows down); no shakes; no sudden zooms (one 1-frame accent allowed);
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
sm = np.convolve(sp, np.ones(9) / 9, mode="same"); moving = sm > 1.5; moves, i = [], 0
while i < n:
    if moving[i]:
        j = i
        while j + 1 < n and moving[j + 1]: j += 1
        if j - i >= 8:
            seg = sm[i:j + 1]; top = seg.max()
            peaks = sum(1 for q in range(1, len(seg) - 1) if seg[q] >= seg[q - 1] and seg[q] > seg[q + 1] and seg[q] > 0.6 * top)
            moves.append((i + 1, j + 1, peaks))
        i = j + 1
    else: i += 1
multi = [m for m in moves if m[2] > 1]
shots = D.get("shots", [])
print(f"{n + 1} frames · still {100 * float((speed < 1.5).mean()):.0f} % (reference 9-17 %) · longest dead rest {longest[0]} f at f{longest[1]} (max 13)")
print("  moves: " + (", ".join(f"f{s}-{e} ({p} peak{'s' if p > 1 else ''})" for s, e, p in moves) or "none"))
print(f"  shakes: {len(shakes)} {shakes[:12]} · sudden zooms: {len(zoom_bad)} {zoom_bad[:12]} · accents used: {min(1, len(accents))}")
fails = []
if shakes: fails.append(f"{len(shakes)} shakes")
if zoom_bad: fails.append(f"{len(zoom_bad)} sudden zooms")
if longest[0] > 13: fails.append(f"dead camera for {longest[0]} f from f{longest[1]} (add a slow push, +0.07..0.13 % zoom per frame)")
if multi: fails.append("moves with more than one speed peak (stop-go): " + ", ".join(f"f{s}-{e}" for s, e, p in multi))
print("PASS" if not fails else "FAIL: " + "; ".join(fails)); sys.exit(1 if fails else 0)
