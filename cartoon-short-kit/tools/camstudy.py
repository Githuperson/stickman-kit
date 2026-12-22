#!/usr/bin/env python3
"""Camera study of reference shorts, sampled at EXACTLY 5 fps (one measurement per 0.2 s).
   python3 camstudy.py <folder_or_mp4...> [--out docs/camera_study]       needs ffmpeg, numpy, opencv-python(-headless)
Per 0.2 s step it measures the global image motion of the background (LK optical flow + RANSAC similarity): pan x/y (px at 1080 wide) and zoom (%).
It cuts the video into shots (hard cuts = pixel change, dissolves = brightness-weighted change), and for every shot reports duration, net zoom, net pan,
direction, how the speed is shaped (bell: where the peak sits, ease in/out, holds) and what the framing does. Writes <out>.json and <out>.md."""
import json, os, subprocess, sys
import numpy as np, cv2
FPS = 5; W, H = 270, 480; K = 1080 / W
def frames(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"fps={FPS},scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)
def motion(a, b):
    pts = cv2.goodFeaturesToTrack(a, 400, 0.01, 6)
    if pts is None or len(pts) < 15: return None
    nx, st, _ = cv2.calcOpticalFlowPyrLK(a, b, pts, None, winSize=(21, 21), maxLevel=3)
    m = st.ravel() == 1
    if m.sum() < 15: return None
    M, inl = cv2.estimateAffinePartial2D(pts[m], nx[m], method=cv2.RANSAC, ransacReprojThreshold=1.5)
    if M is None or inl.sum() < 12: return None
    c = np.array([W / 2, H / 2, 1.0]); d = M @ c - c[:2]; s = float(np.hypot(M[0, 0], M[1, 0]))
    return (float(d[0]) * K, float(d[1]) * K, (s - 1) * 100, float(inl.sum() / len(inl)))
def study(p):
    F = frames(p); n = len(F); Ff = F.astype(np.float32)
    diff = np.array([np.abs(Ff[i + 1] - Ff[i]).mean() for i in range(n - 1)])
    T = [motion(F[i], F[i + 1]) for i in range(n - 1)]
    def hist(a): h = cv2.calcHist([a], [0], None, [32], [0, 256]).ravel(); return h / h.sum()
    H_ = [hist(f) for f in F]; hi = np.array([float(np.minimum(H_[i], H_[i + 1]).sum()) for i in range(n - 1)])   # intersection: 1 = same picture
    valid = np.array([t is not None and t[3] >= 0.2 and abs(t[2]) < 25 and np.hypot(t[0], t[1]) < 300 and hi[i] >= 0.8 for i, t in enumerate(T)])
    cut = np.array([hi[i] < 0.8 for i in range(n - 1)])      # a cut / dissolve changes the tone histogram; a camera move on one set does not
    steps = []   # per step: (t, pan_x, pan_y, zoom%, valid, cut)
    for i in range(n - 1):
        t = T[i] if valid[i] else (0, 0, 0, 0)
        steps.append(dict(t=round(i / FPS, 1), x=round(t[0], 1), y=round(t[1], 1), z=round(t[2], 2), ok=bool(valid[i]), cut=bool(cut[i])))
    # shots = runs between cuts; moves = runs of valid steps inside a shot with the same zoom direction
    # a dissolve or fast move trips the histogram test for 1-3 steps in a row: merge them into ONE transition, and fold any "shot" under 0.6 s into it
    shots, a, i = [], 0, 0
    while i < n - 1:
        if cut[i]:
            j = i
            while j + 1 < n - 1 and cut[j + 1]: j += 1
            if i - a >= 3: shots.append((a, i - 1))          # the piece before the transition, only if it is a real shot (>= 0.6 s)
            a = j + 1; i = j + 1
        else: i += 1
    if n - 1 - a >= 3: shots.append((a, n - 1))
    trans = int(sum(1 for i in range(1, n - 1) if cut[i] and not cut[i - 1]) + int(cut[0]))
    S = []
    for (s0, e0) in shots:
        L = e0 - s0 + 1; ok = [steps[i] for i in range(s0, e0) if steps[i]["ok"]]
        if len(ok) < 2: S.append(dict(start=round(s0 / FPS, 1), dur=round(L / FPS, 2), measured=len(ok))); continue
        z = np.array([q["z"] for q in ok]); px = np.array([q["x"] for q in ok]); py = np.array([q["y"] for q in ok])
        sp = np.hypot(px, py) + np.abs(z) / 100 * 540
        net_z = float(((1 + z / 100).prod() - 1) * 100); pan = float(np.hypot(px.sum(), py.sum()))
        kind = "push-in" if net_z > 4 else "pull-out" if net_z < -4 else ("pan" if pan > 40 else "hold")
        S.append(dict(start=round(s0 / FPS, 1), dur=round(L / FPS, 2), measured=len(ok), kind=kind, zoom_pct=round(net_z, 1), pan_px=round(pan),
                      zoom_pct_per_s=round(float(z.mean()) * FPS, 1), pan_px_per_s=round(pan / (L / FPS)), speed=[round(float(v), 1) for v in sp]))
    return dict(video=os.path.basename(p), seconds=round(n / FPS, 1), transitions=trans, steps=steps, shots=S)

def aggregate(R):
    allshots = [s for r in R for s in r["shots"]]; dur = np.array([s["dur"] for s in allshots]); total = sum(r["seconds"] for r in R)
    meas = [s for s in allshots if "kind" in s and s["dur"] >= 1.0]
    kinds = {k: sum(s["dur"] for s in meas if s["kind"] == k) for k in ("push-in", "pull-out", "pan", "hold")}; kt = sum(kinds.values()) or 1
    zr = np.array([s["zoom_pct_per_s"] for s in meas if s["kind"] == "push-in"]); zo = np.array([abs(s["zoom_pct_per_s"]) for s in meas if s["kind"] == "pull-out"]); pr = np.array([s["pan_px_per_s"] for s in meas])
    # normalised speed profile of long moves (>= 2 s): resample to 10 bins, mean over shots
    prof = []; peakpos = []
    for s in meas:
        if s["dur"] >= 2.0 and len(s["speed"]) >= 8:
            sv = np.convolve(s["speed"], np.ones(3) / 3, mode="same"); peakpos.append(float(np.argmax(sv) / (len(sv) - 1))); s["_flat"] = float(sv.mean() / (sv.max() or 1))
            v = np.convolve(s["speed"], np.ones(3) / 3, mode="same"); b = np.array_split(v, 10); m = np.array([x.mean() if len(x) else 0 for x in b]); prof.append(m / (m.max() or 1))
    zs = [q["z"] for r in R for q in r["steps"] if q["ok"]]
    first3 = [r["steps"][:15] for r in R]
    A = dict(videos=len(R), seconds=round(total, 1), shots=len(allshots), transitions_per_10s=round(10 * sum(r['transitions'] for r in R) / total, 1),
             shot_len_s=dict(p10=round(float(np.percentile(dur, 10)), 1), p25=round(float(np.percentile(dur, 25)), 1), median=round(float(np.median(dur)), 1), p75=round(float(np.percentile(dur, 75)), 1), p90=round(float(np.percentile(dur, 90)), 1)),
             time_share_pct={k: round(100 * v / kt) for k, v in kinds.items()},
             push_in_pct_per_s=dict(median=round(float(np.median(zr)), 1), p25=round(float(np.percentile(zr, 25)), 1), p75=round(float(np.percentile(zr, 75)), 1), p90=round(float(np.percentile(zr, 90)), 1)), pull_out_pct_per_s=dict(median=round(float(np.median(zo)), 1), p75=round(float(np.percentile(zo, 75)), 1)),
             pan_px_per_s=dict(median=round(float(np.median(pr))), p75=round(float(np.percentile(pr, 75))), p90=round(float(np.percentile(pr, 90)))),
             step_zoom_pct_per_0_2s=dict(median_abs=round(float(np.median(np.abs(zs))), 2), p90_abs=round(float(np.percentile(np.abs(zs), 90)), 2)),
             speed_profile_10bins=[round(float(x), 2) for x in np.mean(prof, axis=0)] if prof else None, long_moves=len(prof), peak_position_quartiles=[round(float(x), 2) for x in np.percentile(peakpos, [25, 50, 75])] if peakpos else None, flatness_mean_over_peak=round(float(np.mean([s['_flat'] for s in meas if '_flat' in s])), 2) if peakpos else None,
             first3s_transitions=round(float(np.mean([sum(1 for k in range(len(f)) if f[k]["cut"] and (k == 0 or not f[k - 1]["cut"])) for f in first3])), 1),
             per_video=[dict(video=r["video"], shots=len(r["shots"]), transitions=r["transitions"], median_shot_s=round(float(np.median([s["dur"] for s in r["shots"]])), 1)) for r in R])
    return A

if __name__ == "__main__":
    a = sys.argv[1:]; outp = "camera_study"
    if "--out" in a: i = a.index("--out"); outp = a[i + 1]; del a[i:i + 2]
    vids = []
    for x in a: vids += [os.path.join(x, f) for f in sorted(os.listdir(x)) if f.lower().endswith(".mp4")] if os.path.isdir(x) else [x]
    R = [study(v) for v in vids]; A = aggregate(R)
    json.dump(dict(fps=FPS, aggregate=A, videos=[{k: v for k, v in r.items() if k != "steps"} for r in R]), open(outp + ".json", "w"), indent=1)
    print(json.dumps(A, indent=1))
