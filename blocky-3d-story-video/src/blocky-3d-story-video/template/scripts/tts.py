"""Free narration for drafts (or for the final video if the user likes it): script.txt -> narration.wav + words.json.

  python scripts/tts.py projects/<name> [--voice en-US-AndrewMultilingualNeural] [--rate +12%] [--engine edge|flite|silent]

edge   Microsoft's free neural voices (pip install edge-tts). Sends the script text to Microsoft's speech service.
flite  offline robotic voice built into many ffmpeg builds: for timing drafts only.
silent no voice: evenly spaced words, for staging checks.
edge and flite are timed per sentence or word; run scripts/align.py afterwards for exact word times.
(Idea from town-story-engine's narration tools.)
"""
import argparse, asyncio, json, os, re, subprocess, sys, wave

ap = argparse.ArgumentParser()
ap.add_argument("project"); ap.add_argument("--voice", default="en-US-AndrewMultilingualNeural")
ap.add_argument("--rate", default="+12%"); ap.add_argument("--engine", default="edge", choices=["edge", "flite", "silent"])
a = ap.parse_args()
script = open(os.path.join(a.project, "script.txt"), encoding="utf-8").read()
words = [w for w in script.split() if re.search(r"[A-Za-z0-9]", w)]
os.makedirs(os.path.join(a.project, "audio"), exist_ok=True)
out = os.path.join(a.project, "audio", "narration.wav")
try:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    FF = "ffmpeg"
ff = lambda *x: subprocess.run([FF, "-v", "error", "-y", *x], check=True)
timed = []


def spread(chunk, t0, t1):
    weight = [len(re.sub(r"\W", "", w)) + 2 for w in chunk]
    t = t0
    for w, k in zip(chunk, weight):
        d = (t1 - t0) * k / sum(weight)
        timed.append({"w": w, "t": round(t, 3), "end": round(t + d * 0.92, 3)}); t += d


if a.engine == "edge":
    import edge_tts

    async def run():
        marks = []
        c = edge_tts.Communicate(script, a.voice, rate=a.rate, boundary="WordBoundary")
        with open(out + ".mp3", "wb") as f:
            async for m in c.stream():
                if m["type"] == "audio":
                    f.write(m["data"])
                elif m["type"] == "WordBoundary":
                    marks.append((m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7))
        return marks
    marks = asyncio.run(run())
    ff("-i", out + ".mp3", "-ac", "1", "-ar", "48000", out); os.remove(out + ".mp3")
    if len(marks) == len(words):
        timed = [{"w": w, "t": round(t0, 3), "end": round(t1, 3)} for w, (t0, t1) in zip(words, marks)]
    else:
        print(f"the service split the text into {len(marks)} words, the script has {len(words)}: run scripts/align.py for exact times")
        spread(words, marks[0][0], marks[-1][1])
elif a.engine == "flite":
    sentences = [s for s in re.split(r"(?<=[.!?])\s+|\n+", script.strip()) if s.strip()]
    parts, t = [], 0.0
    for i, s in enumerate(sentences):
        p = os.path.join(a.project, "audio", f"_s{i}.wav"); tf = p + ".txt"
        open(tf, "w").write(s)
        ff("-f", "lavfi", "-i", f"flite=textfile={tf}:voice=rms", "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.12,apad=pad_dur=0.16", "-ac", "1", "-ar", "48000", p)
        os.remove(tf)
        with wave.open(p) as w:
            d = w.getnframes() / w.getframerate()
        spread([w for w in s.split() if re.search(r"[A-Za-z0-9]", w)], t, t + d - 0.16)
        t += d; parts.append(p)
    lst = os.path.join(a.project, "audio", "_list.txt")
    open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out)
    for p in parts + [lst]:
        os.remove(p)
else:
    spread(words, 0.0, len(words) / 3.0)
    ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(len(words) / 3.0), out)
json.dump({"speech_end": timed[-1]["end"], "words": timed}, open(os.path.join(a.project, "words.json"), "w"), indent=1)
print(f"{out} + words.json: {len(timed)} words, {timed[-1]['end']:.1f} s ({a.engine})")
