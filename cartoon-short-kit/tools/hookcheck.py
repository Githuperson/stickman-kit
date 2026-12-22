#!/usr/bin/env python3
"""Hook + title lint (the first second decides whether YouTube shows the short to more people).
usage: python3 hookcheck.py script.txt ["Title text"] [--phrases work/phrases.json]
Checks: hook length, throat-clearing openers, hook states a question/paradox/number, title does not give the answer away,
title is a curiosity question, and (with phrases.json from timing.py) that speech starts within 0.4 s and the hook sentence lasts <= 4 s."""
import json, re, sys
a = sys.argv[1:]; ph = None
if "--phrases" in a: i = a.index("--phrases"); ph = json.load(open(a[i + 1])); del a[i:i + 2]
txt = open(a[0]).read().strip(); title = a[1] if len(a) > 1 else None
first = re.split(r"(?<=[.!?…])\s+", txt)[0]; words = first.split(); bad = []; ok = []
def chk(c, good, fail): (ok if c else bad).append(good if c else fail)
chk(len(words) <= 16, f"hook is {len(words)} words", f"hook is {len(words)} words: cut to 16 or fewer (say the strange thing, nothing else)")
chk(not re.match(r"(?i)(today|in this (video|short)|let me tell|have you ever|did you know|welcome|hi |hey )", first), "no throat-clearing opener",
    "hook opens with throat-clearing (today / did you know / welcome / have you ever): viewers swipe in the first second. Start on the strange fact.")
chk(bool(re.search(r"\d|\?|!|…|\b(never|only|first|last|secret|why|how|impossible|twice|nobody|everyone|desperate)\b", first, re.I)), "hook has a hook word (number / question / superlative / paradox)",
    "hook has no number, question, paradox or strong word: state the absurd fact more concretely")
if title:
    tw = title.split(); chk(4 <= len(tw) <= 12, f"title is {len(tw)} words", f"title is {len(tw)} words: aim for 5-10")
    chk(bool(re.match(r"(?i)(why|how|what|who|when|where|the (man|woman|guy|soldier|men|people)|this)\b", title)) or "?" in title, "title opens a question / curiosity gap",
        "title is a statement or a topic: turn it into a question the viewer needs answered (Why he ... / How a ... becomes ...)")
    # answer leak: a rare word of the LAST sentence appearing in the title
    last = re.split(r"(?<=[.!?…])\s+", txt)[-1].lower(); lw = {w for w in re.findall(r"[a-z']{6,}", last)}
    leak = [w for w in re.findall(r"[a-z']{6,}", title.lower()) if w in lw]
    chk(not leak, "title does not repeat the payoff line", f"title shares words with the last line ({', '.join(leak)}): never put the answer in the title")
    chk(not re.match(r"(?i)facts? (about|on)|\w+ facts\b|the history of|history of", title), "title is not a topic label", "title reads like a topic label (facts about / history of): it gives no reason to click")
if ph:
    seg = (ph["segments"] if isinstance(ph, dict) else ph)[0]; s, e = (seg["start"], seg.get("end")) if isinstance(seg, dict) else (seg[0], seg[1])
    chk(s <= 0.4, f"speech starts at {s:.2f}s", f"speech starts at {s:.2f}s: trim the leading silence, the hook must be audible inside 0.4 s")
    if e: chk(e - s <= 4.5, f"hook sentence lasts {e - s:.1f}s", f"hook sentence lasts {e - s:.1f}s: over 4.5 s the swipe has already happened")
print("HOOK:", first); [print("  ok  ", m) for m in ok]; [print("  FIX ", m) for m in bad]
sys.exit(1 if bad else 0)
