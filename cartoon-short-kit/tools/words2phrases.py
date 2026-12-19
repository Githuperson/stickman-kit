#!/usr/bin/env python3
"""Word timestamps -> work/phrases.json (frame ranges per phrase). Replaces timing.py when the TTS returns word times
(ElevenLabs does).   python3 words2phrases.py words.json [--fps 30] [--out work]
words.json = [{"word":"In","start":0.0,"end":0.2}, ...]  (seconds).  Phrases split at . ! ? , ; : and at gaps > 0.25 s."""
import json, sys, os, argparse
ap = argparse.ArgumentParser(); ap.add_argument("words"); ap.add_argument("--fps", type=int, default=30); ap.add_argument("--out", default="work"); a = ap.parse_args()
W = json.load(open(a.words)); ph = []; cur = []
for i, w in enumerate(W):
    cur.append(w); gap = (W[i + 1]["start"] - w["end"]) if i + 1 < len(W) else 9
    if w["word"].rstrip()[-1:] in ".!?,;:" or gap > 0.25 or i + 1 == len(W):
        ph.append({"text": " ".join(x["word"] for x in cur), "t0": cur[0]["start"], "t1": cur[-1]["end"],
                   "f0": round(cur[0]["start"] * a.fps), "f1": round(cur[-1]["end"] * a.fps)}); cur = []
os.makedirs(a.out, exist_ok=True); json.dump(ph, open(f"{a.out}/phrases.json", "w"), indent=1)
for p in ph: print(f'{p["f0"]:4d}-{p["f1"]:4d}  {p["t0"]:6.2f}-{p["t1"]:6.2f}  {p["text"]}')
print("total frames", round(W[-1]["end"] * a.fps) + 6)
