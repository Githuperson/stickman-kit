"""Automatic staging: plan.json (lines, places, actions) -> script.txt + story.json.

  python scripts/plan.py projects/<name>            # writes script.txt and story.json
  python scripts/plan.py projects/<name> --script   # writes only script.txt (before the voice-over exists)

With words.json present, cuts are timed from the real voice; without it, from 3 words a second.
The idea (beats + automatic coverage) comes from town-story-engine (MIT); this is a new implementation for this engine.

plan.json
{
  "audio": "audio/<name>.wav",
  "names": ["Huss"], "captionStyle": {"mode": "word", "color": "#ffe14a"},
  "scenes": { "home": {"set": "bedroom", "look": "BRIGHT_ROOM", "setParams": {}, "items": [], "crowds": [], "vfx": []} },
  "beats": [
    {"text": "exact script words for this beat", "scene": "home",
     "place": {"leo": [-2, 0, 20], "mom": [3, -1, -20]},       # x, z, yaw (0 = facing the camera). Kept until changed.
     "do": [ {"who": "leo", "do": "face", "face": "shocked", "at": "w3"},
             {"who": "leo", "do": "clip", "clip": "handsOnHead", "at": "w3"},
             {"who": "leo", "do": "walk", "to": [0, 0]},        # or "run": travels over the beat
             {"who": "leo", "do": "tag", "style": "ring", "text": "100", "at": "w0"},
             {"who": "leo", "do": "talk"},                       # mouth moves with the words
             {"who": "mom", "do": "hide"} ],
     "title": "DAY 3",  "items": [], "vfx": [], "crowds": [], "sfx": [{"type": "pop_b", "at": "w3"}],
     "focus": "leo",                  # whom the camera favours (default: first actor in "do", else first placed)
     "shots": [ {"at": "w0", "cam": "close", "on": "leo"} ]     # optional; omit for automatic coverage
    } ]
}
Cameras: close, medium, wide, two, low, high, over, pushWide, crowd.
"""
import json, math, os, re, sys

norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
words_of = lambda t: [w for w in t.split() if norm(w)]
MAX_SHOT = 1.8
GESTURES = ["handsOut", "point", "shrug", "handToChin", "handsOut", None]   # something to do with the arms while talking
CYCLE = ["medium", "close", "wide", "medium", "low", "close", "two"]
ACTIONS = {"face", "clip", "walk", "run", "tag", "talk", "hide", "look", "prop", "y"}


def at_word(v, base, n):
    """'wN' inside a beat -> global word index."""
    m = re.match(r"w(\d+)$", str(v if v is not None else "w0"))
    if not m:
        sys.exit(f'bad "at": {v!r} (use "w0", "w1", ...)')
    return base + min(int(m.group(1)), n - 1)


def camera(kind, who, people, others_in_frame, tagged=False):
    """who = (x, z, yaw, y). The frame is 9:16: a distance d shows 0.87 d studs of height and 0.49 d of width."""
    x, z, yaw, y = who
    a = max(-50, min(50, ((yaw + 180) % 360) - 180))       # never from behind the back wall
    def cam(dist, az, height, ty, tx=x, tz=z, push=0.86, fov=47):
        r = math.radians(az)
        key = lambda d, u: {"u": u, "pos": [round(tx + math.sin(r) * d, 2), round(height, 2), round(tz + math.cos(r) * d, 2)], "target": [round(tx, 2), round(ty, 2), round(tz, 2)]}
        return {"fov": fov, "keys": [key(dist, 0), {**key(dist * push, 1), "ease": "linear"}]}
    if kind == "close":
        return cam(8.4, a * 0.6, y + 4.8, y + 4.4, push=0.92) if tagged else cam(6.8, a * 0.6, y + 4.6, y + 3.9, push=0.88)
    if kind == "medium":
        return cam(10.0, a * 0.8 + 8, y + 4.9, y + (4.0 if tagged else 3.5))
    if kind == "low":
        return cam(10.5, a * 0.5 - 14, y + 1.8, y + 3.6, push=0.88)
    if kind == "high":
        return cam(15.0, a * 0.5 + 20, y + 11.0, y + 2.8)
    if kind == "over" and others_in_frame:
        ox, oz = others_in_frame[0][0], others_in_frame[0][1]
        dx, dz = ox - x, oz - z
        az = math.degrees(math.atan2(dx, dz)) + 16
        az = max(-70, min(70, az))
        return cam(math.hypot(dx, dz) + 7.0, az, y + 5.6, y + 3.6, push=0.92)
    if kind in ("two", "wide", "pushWide", "crowd"):
        pts = people or [who]
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        spread = max(p[0] for p in pts) - min(p[0] for p in pts)
        need = max(13.0, (spread + 4.6) / 0.49)
        if kind == "two":
            return cam(need, 6, 5.4, 3.0, cx, cz)
        if kind == "crowd":
            return cam(max(need, 34), 14, 17.0, 2.5, cx, cz - 4, push=0.82)
        return cam(max(need, 22), -18 if kind == "wide" else 0, 7.0, 3.6, cx, cz, push=0.78 if kind == "pushWide" else 0.9)
    return cam(12.0, a * 0.8, y + 5.0, y + 3.3)


def main():
    proj = sys.argv[1]
    plan = json.load(open(os.path.join(proj, "plan.json"), encoding="utf-8"))
    beats = plan["beats"]
    text = [w for b in beats for w in words_of(b["text"])]
    open(os.path.join(proj, "script.txt"), "w", encoding="utf-8").write("\n".join(b["text"] for b in beats) + "\n")
    if "--script" in sys.argv:
        print(f"wrote {proj}/script.txt ({len(text)} words)"); return

    wp = os.path.join(proj, "words.json")
    if os.path.exists(wp):
        w = json.load(open(wp, encoding="utf-8"))["words"]
        if len(w) != len(text):
            sys.exit(f"words.json has {len(w)} words, the plan has {len(text)}: align the voice against the new script.txt")
        times = [x["t"] for x in w]; end = w[-1]["end"]
    else:
        times = [i / 3.0 for i in range(len(text))]; end = len(text) / 3.0
        print("no words.json: cuts are placed at 3 words a second (run again after align.py)")

    base, state, shots, auto = 0, {}, [], 0
    for bi, b in enumerate(beats):
        n = len(words_of(b["text"]))
        if not n:
            sys.exit(f"beat {bi} has no words")
        sc = plan["scenes"].get(b.get("scene", ""))
        if sc is None:
            sys.exit(f'beat {bi}: unknown scene {b.get("scene")!r}')
        if bi and b.get("scene") != beats[bi - 1].get("scene"):
            state = {}
        for who, p in b.get("place", {}).items():
            state[who] = {"pos": [p[0], p[1]], "yaw": p[2] if len(p) > 2 else 0, "face": state.get(who, {}).get("face", "neutralTalk"), "clips": [], "y": p[3] if len(p) > 3 else 0, "tags": []}
        acts = b.get("do", [])
        for a in acts:
            if a.get("do") not in ACTIONS:
                sys.exit(f'beat {bi}: unknown action {a.get("do")!r}. Known: {", ".join(sorted(ACTIONS))}')
            if a["who"] not in state:
                sys.exit(f'beat {bi}: "{a["who"]}" has no place in this scene')
        next_time = times[base + n] if base + n < len(times) else end + 1.0

        # shot boundaries: given, or a cut at least every MAX_SHOT seconds on a word boundary
        if b.get("shots"):
            cuts = [(at_word(s.get("at"), base, n), s) for s in b["shots"]]
            if cuts[0][0] != base:
                cuts.insert(0, (base, {}))
        else:
            cuts = [(base, {})]
            for i in range(base + 1, base + n):
                if times[i] - times[cuts[-1][0]] >= MAX_SHOT * 0.75 and next_time - times[i] >= 0.7:
                    cuts.append((i, {}))

        for si, (cue, spec) in enumerate(cuts):
            stop = cuts[si + 1][0] if si + 1 < len(cuts) else base + n      # first word of the next shot
            visible = {k: v for k, v in state.items() if not any(a["who"] == k and a["do"] == "hide" for a in acts)}
            focus = spec.get("on") or b.get("focus") or next((a["who"] for a in acts if a["do"] != "hide"), None) or next(iter(visible), None)
            kind = spec.get("cam")
            if not kind:
                kind = "pushWide" if bi == 0 and si == 0 else CYCLE[auto % len(CYCLE)]
                auto += 1
                if kind == "two" and len(visible) < 2:
                    kind = "medium"
            actors = []
            for name, st in visible.items():
                a_out = {"character": name, "pos": list(st["pos"]), "yaw": st["yaw"], "bounce": True,
                         "faces": [{"f": 0, "v": st["face"]}], "clips": [{"clip": c, "at": -60} for c in st["clips"]]}
                if st["y"]:
                    a_out["y"] = st["y"]
                tags = [dict(t, f=-60) for t in st["tags"]]
                for a in acts:
                    if a["who"] != name:
                        continue
                    w_i = at_word(a.get("at"), base, n)
                    d = a["do"]
                    if d == "talk":
                        a_out["talk"] = [base, base + n - 1]
                    elif d == "look":
                        a_out["look"] = a["xy"]
                    elif d == "y":
                        a_out["y"] = st["y"] = a["to"]
                    elif d in ("walk", "run"):
                        (x0, z0), (x1, z1) = st.get("from", st["pos"]), a["to"]
                        t0, t1 = times[base], min(next_time, end)
                        u = lambda i: max(0, min(1, (times[i] - t0) / max(0.01, t1 - t0))) if i < len(times) else 1
                        lerp = lambda k: [round(x0 + (x1 - x0) * k, 2), round(z0 + (z1 - z0) * k, 2)]
                        a_out["pos"] = lerp(u(cue)); a_out["to"] = lerp(u(stop))
                        a_out.pop("yaw")
                        a_out["clips"].append({"clip": "runLeaning" if d == "run" else "walk", "at": -100})
                        st["from"] = [x0, z0]
                    elif w_i < stop:        # things that happen on a word: keep them once they have happened
                        when = {"word": w_i} if w_i >= cue else None
                        if d == "face":
                            if when:
                                a_out["faces"].append({**when, "v": a["face"]})
                            else:
                                a_out["faces"][0]["v"] = a["face"]
                        elif d == "clip":
                            a_out["clips"].append({"clip": a["clip"], **(when or {"at": -60})})
                        elif d == "tag":
                            t = {k: v for k, v in a.items() if k not in ("who", "do", "at")}
                            tags = [x for x in tags if x["style"] != t["style"]]
                            tags.append({**t, **(when or {"f": -60})})
                if tags:
                    a_out["tags"] = tags
                actors.append(a_out)

            fa = next((a for a in actors if a["character"] == focus), None)
            pos_of = lambda a: (a.get("to") or a["pos"]) if a.get("to") else a["pos"]
            who = (*((pos_of(fa) if fa else [0, 0])), fa.get("yaw", 0) if fa else 0, fa.get("y", 0) if fa else 0)
            if fa and fa.get("to"):   # follow a walker: average of where the shot starts and ends
                who = ((fa["pos"][0] + fa["to"][0]) / 2, (fa["pos"][1] + fa["to"][1]) / 2, 0, fa.get("y", 0))
            people = [(*pos_of(a),) for a in actors]
            others = [pos_of(a) for a in actors if a["character"] != focus]
            tagged = bool(fa) and any(t["style"] in ("ring", "burst", "crown", "big") for t in fa.get("tags", []))
            cam = camera(kind, who, people, others, tagged)
            if kind in ("low", "over"):
                cam["roll"] = 4 if bi % 2 else -4       # a slight tilt on the dramatic angles
            if fa and not fa.get("to") and len(fa["clips"]) == 0:
                g = GESTURES[(bi + si) % len(GESTURES)]
                if g and (fa.get("talk") or si % 2 == 0):
                    fa["clips"].append({"clip": g, "at": 2})
            if fa and fa.get("to"):
                dx, dz = fa["to"][0] - fa["pos"][0], fa["to"][1] - fa["pos"][1]
                for k, s in zip(cam["keys"], (-0.5, 0.5)):
                    for p in ("pos", "target"):
                        k[p][0] = round(k[p][0] + dx * s, 2); k[p][2] = round(k[p][2] + dz * s, 2)
            shot = {"id": f"{bi:02d}_{si}_{kind}", "cue": cue, "set": sc["set"], "look": sc["look"], "actors": actors, "camera": cam,
                    "shadow": {"focus": [who[0], 0, who[1]], "extent": 40 if kind in ("wide", "crowd", "pushWide") else 18}}
            for key in ("setParams", "lookOverrides"):
                if sc.get(key):
                    shot[key] = sc[key]
            for key in ("items", "vfx", "crowds"):
                both = sc.get(key, []) + b.get(key, [])
                if both:
                    shot[key] = both
            title = spec.get("title", b.get("title") if si == 0 else None)
            if title:
                shot["title"] = title
            sfx = [{**x, "word": at_word(x.get("at"), base, n)} for x in b.get("sfx", [])]
            sfx = [{k: v for k, v in x.items() if k != "at"} for x in sfx if cue <= x["word"] < stop]
            if sfx:
                shot["sfx"] = sfx
            shots.append(shot)

        # carry expressions, poses, tags and positions into the next beat
        for a in acts:
            st = state[a["who"]]
            if a["do"] == "face":
                st["face"] = a["face"]
            elif a["do"] == "clip":
                st["clips"] = [a["clip"]] if a["clip"] in ("sit", "typing", "crossArms", "lieBack", "faceDown", "slump", "handsOnHead", "handsOut", "point", "facepalm", "handToChin", "armsUp", "hug", "danceLoop", "cheerLoop") else []
            elif a["do"] == "tag" and a["style"] in ("ring", "burst", "crown"):
                st["tags"] = [{k: v for k, v in a.items() if k not in ("who", "do", "at")}]
            elif a["do"] in ("walk", "run"):
                st["pos"] = a["to"]; st.pop("from", None)
        for who_name in [a["who"] for a in acts if a["do"] == "hide"]:
            state.pop(who_name, None)
        base += n

    story = {k: plan[k] for k in ("audio", "names", "captionStyle", "width", "height", "soundWords", "endHoldFrames") if k in plan}
    story["shots"] = shots
    json.dump(story, open(os.path.join(proj, "story.json"), "w", encoding="utf-8"), indent=1)
    print(f"wrote {proj}/story.json: {len(shots)} shots from {len(beats)} beats, {len(text)} words")


if __name__ == "__main__":
    main()
