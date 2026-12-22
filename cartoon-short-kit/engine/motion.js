// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M } from './motion.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land (reference "burst" moves)
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle (pops, arrivals)
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15; // gentle push-in during holds
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  return c;
};
/** CAMERA LANGUAGE MEASURED ON 5 REFERENCE SHORTS AT EXACTLY 5 fps (docs/CAMERA_STUDY.md, tools/camstudy.py).
 *  Time share: push-in 70 %, pull-out 17 %, pan 10 %, hold 4 %.  Push-in median 9.3 %/s (IQR 5.4-14, p90 22.7), pull-out median 8.7 %/s (p75 13),
 *  pan median 0.043 frame-widths/s (p90 0.145).  Speed is mostly CONSTANT through a move (mean/peak 0.45-0.5, not a bell) and tapers only at the very end.
 *  Shots: a transition every ~2.6 s (median shot 1.6-3 s), usually a dissolve THROUGH the world; the camera never rests.
 *  camMove = one dolly+drift segment:  push = move toward the look point, pull = away, pan = sideways only. pct = zoom % per second, drift = [right, up] in frame widths/s. */
export const CAMSTUDY = { push: 9.3, pull: 8.7, pan: 0.043, taper: 0.12, share: { push: 0.70, pull: 0.17, pan: 0.10, hold: 0.04 } };
const prof = (t, tau) => { t = clamp(t); if (tau <= 0) return t; const k = 1 - tau / 2; if (t <= 1 - tau) return t / k; const u = t - (1 - tau); return ((1 - tau) + u - u * u / (2 * tau)) / k; };
export const camMove = (f, a, b, { pos, look, fov = 40, move = 'push', pct, drift = [0, 0], taper = CAMSTUDY.taper }) => {
  const T = (b - a) / 30, s = prof((f - a) / Math.max(1, b - a), taper), r = Math.log(1 + (pct ?? (move === 'pull' ? CAMSTUDY.pull : move === 'pan' ? 0 : CAMSTUDY.push)) / 100);
  const z = Math.exp((move === 'pull' ? -1 : move === 'pan' ? 0 : 1) * r * T * s);       // zoom factor reached so far
  const dir = [pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]], d0 = Math.hypot(...dir), n = dir.map((v) => v / d0), d = d0 / z;
  let p = look.map((v, i) => v + n[i] * d), l = [...look];
  const right = (() => { const rx = n[2], rz = -n[0], m = Math.hypot(rx, rz) || 1; return [rx / m, 0, rz / m]; })(), fw = 2 * d0 * Math.tan(fov * Math.PI / 360) * (1080 / 1920);
  const dx = drift[0] * fw * T * s, dy = drift[1] * fw * T * s;
  p = [p[0] + right[0] * dx, p[1] + dy, p[2] + right[2] * dx]; l = [l[0] + right[0] * dx, l[1] + dy, l[2] + right[2] * dx];
  return { pos: p, look: l, fov, roll: 0 };
};
/** A shot's camera as a chain of camMove segments sharing one start pose: camChain(f, {pos, look, fov}, [{b, move, pct, drift, taper}, ...], a).
 *  Each segment starts where the previous ended (no jump); frames before `a` hold the start pose. */
export const camChain = (f, start, segs, a) => {
  let cur = { pos: start.pos, look: start.look, fov: start.fov ?? 40 }, t0 = a;
  for (let i = 0; i < segs.length; i++) {
    const g = segs[i], o = { ...cur, move: g.move, pct: g.pct, drift: g.drift, taper: g.taper ?? (i === segs.length - 1 ? CAMSTUDY.taper : 0) };   // only the last segment eases out
    if (f <= g.b) return camMove(f, t0, g.b, o);
    cur = { ...camMove(g.b, t0, g.b, o) }; t0 = g.b;
  }
  return { ...cur, roll: 0 };
};
/** Idle life for a card: breathing bob + small sway, deterministic per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1) => ({
  bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
});
/** Blink: 4-frame lid every 0.5-2.3 s. */
export const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8) => { const t = Math.max(0, f - f0) / 30; return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 }; };
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
