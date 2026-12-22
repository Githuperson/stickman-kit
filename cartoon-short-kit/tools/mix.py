#!/usr/bin/env python3
"""Level-locked mix: python3 mix.py voice.mp3 sfx.wav [out mix_raw.wav]      (no music: voice + sound effects only)
Voice is untouched. SFX = 50% of the voice's gated RMS (-6 dB) with peaks capped at 0.7x the voice peak.
Only one linear gain per stem + a final peak limiter (no ducking, no compression). Prints the measured levels."""
import sys, subprocess, wave, numpy as np
SR = 48000
def load(p, n=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy(); return x if n is None else np.pad(x, (0, max(0, n - len(x))))[:n]
def gated_rms(x, gate_db=-45):
    w = int(0.05 * SR); n = len(x) // w
    fr = x[: n * w].reshape(n, w); r = np.sqrt((fr ** 2).mean(1) + 1e-12); ref = r.max()
    keep = r > ref * 10 ** (gate_db / 20); return float(np.sqrt((r[keep] ** 2).mean())) if keep.any() else 1e-6
db = lambda v: 20 * np.log10(max(v, 1e-9))
a = [x for x in sys.argv[1:]]; legacy = len(a) >= 3 and a[2].endswith(".wav") and "music" in a[1].lower()
if legacy: print("note: music stems are no longer part of the pipeline; ignoring", a[1]); a = [a[0]] + a[2:]
voice = load(a[0]); N = len(voice); sfx = load(a[1], N)
rv = gated_rms(voice); pv = np.abs(voice).max()
g = 0.5 * rv / gated_rms(sfx); sfx *= g
pk = np.abs(sfx).max()
if pk > 0.7 * pv: sfx *= 0.7 * pv / pk                      # cap hits so none pokes out over the narration
mix = voice + sfx
peak = np.abs(mix).max()
if peak > 0.97: mix *= 0.97 / peak                          # linear limiter (single gain)
print(f"voice gated RMS {db(rv):.1f} dB | sfx {db(gated_rms(sfx)) - db(rv):+.1f} dB vs voice (peak {db(np.abs(sfx).max()) - db(pv):+.1f} dB vs voice peak) | mix peak {db(np.abs(mix).max()):.1f} dBFS")
out = a[2] if len(a) > 2 else "mix_raw.wav"
with wave.open(out, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
