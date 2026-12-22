#!/usr/bin/env python3
"""Frame numbers for spoken words, so story cues land on the word instead of a hand-typed guess.
usage: python3 wordframes.py words.json "newspaper" "get married" [--fps 30] [--nth 2]
  words.json = [{word,start,end}, ...] (timing.py writes work/words.json; ElevenLabs timestamps work too).
  A multi-word query matches consecutive words. Prints: query  start_frame  end_frame  (first match; --nth N picks the Nth)."""
import json, re, sys
a = sys.argv[1:]; fps = 30; nth = 1
if "--fps" in a: i = a.index("--fps"); fps = float(a[i + 1]); del a[i:i + 2]
if "--nth" in a: i = a.index("--nth"); nth = int(a[i + 1]); del a[i:i + 2]
words = json.load(open(a[0])); norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
W = [norm(w["word"]) for w in words]
for q in a[1:]:
    qs = [norm(x) for x in q.split()]; hits = [i for i in range(len(W) - len(qs) + 1) if W[i:i + len(qs)] == qs]
    if len(hits) < nth: print(f'{q!r}: not found'); continue
    i = hits[nth - 1]; s, e = words[i]["start"], words[i + len(qs) - 1]["end"]
    print(f"{q!r}\tstart f{round(s * fps)}\tend f{round(e * fps)}\t({s:.2f}-{e:.2f}s)" + (f"  [{len(hits)} matches]" if len(hits) > 1 else ""))
