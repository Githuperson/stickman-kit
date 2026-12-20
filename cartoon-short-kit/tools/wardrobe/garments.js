// Wardrobe garment painters. Concatenated after vendor/toonbase.js (uses Pen, blobPts, headBlob, ellPts, rrect, curve, mul, mix, INK ...).
// Every painter draws on a 2x design-scale canvas with the same Pen / ink / gradFill look as the characters.
const SH = [0.64, 0.66, 0.74], LIGHT = rad(-120), S = 2;
const cr = (pts, closed = true, n = 8) => { // Catmull-Rom smoothing
  const out = [], N = pts.length, g = (i) => pts[(i + N) % N], m = closed ? N : N - 1;
  for (let i = 0; i < m; i++) { const a = closed ? g(i - 1) : pts[Math.max(0, i - 1)], b = pts[i], c = g(i + 1), d = closed ? g(i + 2) : pts[Math.min(N - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3))); } }
  return out;
};
export const frame = () => {
  const H0 = headBlob(3, 118, 0), HH = 2 * H0.b, W = 2 * H0.a, u = W / 100;
  const Ta = (0.4 * W) / 1.06, Tb = 0.665 * HH;
  const F = { S, ow: 5 * u * S, thick: thickAngle(LIGHT), u: u * S, HH: HH * S, a: Ta * S, b: Tb * S, H: { ...H0, a: H0.a * S, b: H0.b * S } };
  F.cx = 520; F.topY = 90; F.chinY = F.topY + 0.25 * F.HH; F.hemY = F.chinY + 1.08 * F.HH; F.floorY = F.chinY + 2.4 * F.HH; F.W = 1040; F.Hh = Math.ceil(F.floorY + 60);
  F.tcy = F.topY + F.b; F.torso = () => blobPts(F.cx, F.tcy, { a: F.a, b: F.b, nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0, rot: 0, noise: 0.006, seed: 10 });
  F.hcx = 520; F.hcy = 560; // head frame
  return F;
};
const fill = (p, pts, col, F) => { p.gradFill(pts, col, mul(col, SH), LIGHT); };
const ring = (p, pts, F) => p.inkRing(pts, F.ow, F.thick);
const emblem = (p, kind, x, y, r, col, F) => {
  const o = F.ow * 0.35;
  if (kind === "circle") { p.ell(x, y, r, r, col, o); p.ell(x, y, r * 0.5, r * 0.5, "#ffffff", 0); }
  else if (kind === "star") { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } p.poly(pts, col, o); }
  else if (kind === "chevron") { for (const k of [0, 1]) p.poly([[x - r, y - r * 0.3 + k * r * 0.7], [x, y - r * 0.9 + k * r * 0.7], [x + r, y - r * 0.3 + k * r * 0.7], [x + r, y + r * 0.1 + k * r * 0.7], [x, y - r * 0.5 + k * r * 0.7], [x - r, y + r * 0.1 + k * r * 0.7]], col, o); }
  else if (kind === "cross") { p.poly([[x - r * 0.3, y - r], [x + r * 0.3, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y - r * 0.3], [x + r, y + r * 0.3], [x + r * 0.3, y + r * 0.3], [x + r * 0.3, y + r], [x - r * 0.3, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y + r * 0.3], [x - r, y - r * 0.3], [x - r * 0.3, y - r * 0.3]], col, o); }
  else if (kind === "crest") { p.poly(cr([[x - r * 0.8, y - r], [x + r * 0.8, y - r], [x + r * 0.8, y + r * 0.1], [x, y + r], [x - r * 0.8, y + r * 0.1]], true, 5), col, o); p.stroke([[x, y - r * 0.7], [x, y + r * 0.6]], F.ow * 0.3, "#ffffff"); }
  else if (kind === "bar") { p.poly(rrect(x - r, y - r * 0.35, x + r, y + r * 0.35, r * 0.2), col, o); }
};
const neckHole = (p, F) => { /* tiny shaded neck notch so garments don't float: none needed, head covers it */ };
const hemBand = (p, tp, F, col, h) => p.clip(tp, () => p.poly([[F.cx - F.a * 1.3, F.hemY - h], [F.cx + F.a * 1.3, F.hemY - h], [F.cx + F.a * 1.3, F.hemY + 40], [F.cx - F.a * 1.3, F.hemY + 40]], col, 0));
const stripe = (p, tp, F, y, h, col) => p.clip(tp, () => p.poly([[F.cx - F.a * 1.3, y], [F.cx + F.a * 1.3, y], [F.cx + F.a * 1.3, y + h], [F.cx - F.a * 1.3, y + h]], col, 0));
const buttons = (p, F, x, y0, y1, n, col, r) => { for (let i = 0; i < n; i++) p.ell(x, y0 + (y1 - y0) * i / (n - 1), r, r, col, F.ow * 0.28); };

// ---------------- torso garments ----------------
export const TORSO = {
  tunic(p, o, F) { const tp = F.torso(); fill(p, tp, o.main, F); p.clip(tp, () => {
      if (o.trim) { stripe(p, tp, F, F.hemY - F.HH * 0.12, F.HH * 0.2, o.trim); p.band([[F.cx - F.a * 0.34, F.chinY - 10], [F.cx, F.chinY + F.HH * 0.22], [F.cx + F.a * 0.34, F.chinY - 10]], o.trim, F.u * 6, F.ow * 0.3); }
      if (o.belt) p.band([[F.cx - F.a * 1.2, F.hemY - F.HH * 0.42], [F.cx + F.a * 1.2, F.hemY - F.HH * 0.42]], o.belt, F.HH * 0.075, F.ow * 0.35);
      if (o.belt) p.poly(rrect(F.cx - F.u * 7, F.hemY - F.HH * 0.42 - F.u * 7, F.cx + F.u * 7, F.hemY - F.HH * 0.42 + F.u * 7, 4), o.accent || "#e6c068", F.ow * 0.3);
      if (o.emblem) emblem(p, o.emblem, F.cx - F.a * 0.42, F.chinY + F.HH * 0.42, F.u * 11, o.accent || "#e6c068", F); });
    ring(p, tp, F); },
  uniform(p, o, F) { const tp = F.torso(); fill(p, tp, o.main, F); p.clip(tp, () => {
      stripe(p, tp, F, F.hemY - F.HH * 0.16, F.HH * 0.22, o.trim || mul(o.main, [0.7, 0.7, 0.75]));
      for (const s of [-1, 1]) p.band([[F.cx + s * F.a * 0.8, F.chinY - F.HH * 0.1], [F.cx + s * F.a * 0.95, F.hemY - F.HH * 0.2]], o.trim || "#f4f1ea", F.u * 5, 0, "butt");
      p.stroke([[F.cx, F.chinY + F.HH * 0.12], [F.cx, F.hemY]], F.u * 1.6, mul(o.main, [0.55, 0.55, 0.6]));
      emblem(p, o.emblem || "circle", F.cx - F.a * 0.46, F.chinY + F.HH * 0.4, F.u * 12, o.accent || "#f4c542", F);
      if (o.tag !== false) p.poly(rrect(F.cx + F.a * 0.18, F.chinY + F.HH * 0.34, F.cx + F.a * 0.62, F.chinY + F.HH * 0.46, 4), "#f4f1ea", F.ow * 0.28);
      if (o.pocket) p.poly(rrect(F.cx + F.a * 0.15, F.chinY + F.HH * 0.62, F.cx + F.a * 0.7, F.chinY + F.HH * 0.9, 6), mul(o.main, [0.88, 0.88, 0.92]), F.ow * 0.3); });
    p.band([[F.cx - F.a * 0.42, F.chinY - 8], [F.cx, F.chinY + F.HH * 0.13], [F.cx + F.a * 0.42, F.chinY - 8]], o.collar || o.trim || "#f4f1ea", F.u * 7, F.ow * 0.3);
    ring(p, tp, F); },
  labcoat(p, o, F) { const tp = F.torso(), W = o.main || "#f6f4ef", inner = o.inner || "#4a5a8a"; fill(p, tp, W, F); p.clip(tp, () => {
      const v = [[F.cx - F.a * 0.28, F.chinY - 20], [F.cx + F.a * 0.28, F.chinY - 20], [F.cx + F.a * 0.12, F.hemY + 20], [F.cx - F.a * 0.12, F.hemY + 20]];
      p.poly(v, inner, F.ow * 0.3);
      p.poly([[F.cx - F.a * 0.34, F.chinY - 20], [F.cx - F.a * 0.12, F.chinY - 20], [F.cx - F.a * 0.02, F.chinY + F.HH * 0.36], [F.cx - F.a * 0.2, F.chinY + F.HH * 0.2]], mul(W, [0.93, 0.93, 0.96]), F.ow * 0.35);
      p.poly([[F.cx + F.a * 0.34, F.chinY - 20], [F.cx + F.a * 0.12, F.chinY - 20], [F.cx + F.a * 0.02, F.chinY + F.HH * 0.36], [F.cx + F.a * 0.2, F.chinY + F.HH * 0.2]], mul(W, [0.93, 0.93, 0.96]), F.ow * 0.35);
      buttons(p, F, F.cx + F.a * 0.02, F.chinY + F.HH * 0.42, F.hemY - F.HH * 0.18, 4, "#ffffff", F.u * 3.6);
      p.poly(rrect(F.cx - F.a * 0.78, F.chinY + F.HH * 0.7, F.cx - F.a * 0.32, F.chinY + F.HH * 0.95, 6), mul(W, [0.96, 0.96, 0.98]), F.ow * 0.3);
      p.stroke([[F.cx - F.a * 0.62, F.chinY + F.HH * 0.7], [F.cx - F.a * 0.6, F.chinY + F.HH * 0.52]], F.u * 2.6, o.accent || "#2a64c8");
      for (const s of [-1, 1]) p.stroke([[F.cx + s * F.a * 0.22, F.chinY + F.HH * 0.02], [F.cx + s * F.a * 0.3, F.chinY + F.HH * 0.6]], F.u * 2.4, o.lanyard || "#c0353a");
      p.poly(rrect(F.cx + F.a * 0.18, F.chinY + F.HH * 0.56, F.cx + F.a * 0.5, F.chinY + F.HH * 0.74, 4), "#ffffff", F.ow * 0.28);
      p.poly(rrect(F.cx + F.a * 0.2, F.chinY + F.HH * 0.58, F.cx + F.a * 0.48, F.chinY + F.HH * 0.64, 2), o.lanyard || "#c0353a", 0); });
    ring(p, tp, F); },
  jacket(p, o, F) { const tp = F.torso(); fill(p, tp, o.main, F); p.clip(tp, () => {
      stripe(p, tp, F, F.hemY - F.HH * 0.1, F.HH * 0.2, mul(o.main, [0.78, 0.78, 0.84]));
      p.stroke([[F.cx, F.chinY + F.HH * 0.05], [F.cx, F.hemY]], F.u * 2.4, mul(o.main, [0.5, 0.5, 0.58]));
      for (const s of [-1, 1]) p.poly(rrect(F.cx + s * F.a * 0.78, F.chinY + F.HH * 0.7, F.cx + s * F.a * 0.3, F.chinY + F.HH * 0.78, 4), mul(o.main, [0.7, 0.7, 0.78]), F.ow * 0.25);
      if (o.emblem) emblem(p, o.emblem, F.cx + F.a * 0.45, F.chinY + F.HH * 0.35, F.u * 9, o.accent || "#f4f1ea", F); });
    p.band([[F.cx - F.a * 0.4, F.chinY - 6], [F.cx - F.a * 0.05, F.chinY + F.HH * 0.1], [F.cx + F.a * 0.05, F.chinY + F.HH * 0.1], [F.cx + F.a * 0.4, F.chinY - 6]], mul(o.main, [0.82, 0.82, 0.88]), F.u * 8, F.ow * 0.3);
    ring(p, tp, F); },
  suit(p, o, F) { const tp = F.torso(); fill(p, tp, o.main, F); p.clip(tp, () => {
      p.poly([[F.cx - F.a * 0.3, F.chinY - 20], [F.cx + F.a * 0.3, F.chinY - 20], [F.cx + F.a * 0.12, F.hemY - F.HH * 0.3], [F.cx - F.a * 0.12, F.hemY - F.HH * 0.3]], o.shirt || "#f4f1ea", F.ow * 0.25);
      p.poly([[F.cx - F.a * 0.07, F.chinY + F.HH * 0.04], [F.cx + F.a * 0.07, F.chinY + F.HH * 0.04], [F.cx + F.a * 0.1, F.chinY + F.HH * 0.75], [F.cx, F.chinY + F.HH * 0.85], [F.cx - F.a * 0.1, F.chinY + F.HH * 0.75]], o.tie || "#c0353a", F.ow * 0.3);
      for (const s of [-1, 1]) p.poly([[F.cx + s * F.a * 0.34, F.chinY - 20], [F.cx + s * F.a * 0.12, F.chinY - 20], [F.cx + s * F.a * 0.0, F.chinY + F.HH * 0.5], [F.cx + s * F.a * 0.22, F.chinY + F.HH * 0.36]], mul(o.main, [1.15, 1.15, 1.15]), F.ow * 0.3);
      buttons(p, F, F.cx + F.a * 0.16, F.hemY - F.HH * 0.4, F.hemY - F.HH * 0.2, 2, "#d9dde0", F.u * 3); });
    ring(p, tp, F); },
  hoodie(p, o, F) { const tp = F.torso(); fill(p, tp, o.main, F); p.clip(tp, () => {
      p.poly(rrect(F.cx - F.a * 0.62, F.hemY - F.HH * 0.5, F.cx + F.a * 0.62, F.hemY - F.HH * 0.12, 14), mul(o.main, [0.86, 0.86, 0.9]), F.ow * 0.3);
      for (const s of [-1, 1]) p.stroke([[F.cx + s * F.a * 0.12, F.chinY + F.HH * 0.1], [F.cx + s * F.a * 0.14, F.chinY + F.HH * 0.5]], F.u * 2.4, o.accent || "#f4f1ea");
      stripe(p, tp, F, F.hemY - F.HH * 0.08, F.HH * 0.16, mul(o.main, [0.78, 0.78, 0.84])); });
    p.poly(cr([[F.cx - F.a * 0.5, F.chinY - 10], [F.cx - F.a * 0.2, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.2, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.5, F.chinY - 10], [F.cx, F.chinY - F.HH * 0.12]], true, 6), mul(o.main, [0.8, 0.8, 0.86]), F.ow * 0.6);
    ring(p, tp, F); },
  armor(p, o, F) { const tp = F.torso(), M = o.main || "#aeb6bf"; fill(p, tp, M, F); p.clip(tp, () => {
      for (let r = 0; r < 9; r++) for (let c = -5; c <= 5; c++) { const x = F.cx + c * F.a * 0.2 + (r % 2) * F.a * 0.1, y = F.chinY + F.HH * 0.04 + r * F.HH * 0.13; p.poly(cr([[x - F.a * 0.11, y], [x + F.a * 0.11, y], [x + F.a * 0.11, y + F.HH * 0.06], [x, y + F.HH * 0.13], [x - F.a * 0.11, y + F.HH * 0.06]], true, 4), r % 2 ? mul(M, [0.94, 0.94, 0.96]) : mul(M, [1.04, 1.04, 1.06]), F.ow * 0.18); }
      p.band([[F.cx - F.a * 1.2, F.hemY - F.HH * 0.2], [F.cx + F.a * 1.2, F.hemY - F.HH * 0.2]], o.belt || "#7a4a2a", F.HH * 0.08, F.ow * 0.3);
      p.poly(rrect(F.cx - F.u * 8, F.hemY - F.HH * 0.2 - F.u * 8, F.cx + F.u * 8, F.hemY - F.HH * 0.2 + F.u * 8, 4), o.accent || "#d9a845", F.ow * 0.25); });
    ring(p, tp, F);
    for (const s of [-1, 1]) p.poly(ellPts(F.cx + s * F.a * 0.78, F.chinY + F.HH * 0.1, F.a * 0.42, F.HH * 0.14, 180, 360, s * 8, 20), mul(M, [1.06, 1.06, 1.08]), F.ow * 0.4);
    for (let i = -3; i <= 3; i++) { const x = F.cx + i * 0.27 * F.a; p.poly([[x - F.u * 9, F.hemY - F.HH * 0.1], [x + F.u * 9, F.hemY - F.HH * 0.1], [x + F.u * 9, F.hemY + F.HH * 0.3], [x - F.u * 9, F.hemY + F.HH * 0.3]], o.skirt || "#c0302c", F.ow * 0.4); } },
};
// ---------------- overlays (aprons, scarves) ----------------
export const OVER = {
  apron(p, o, F) { const pts = cr([[F.cx - F.a * 0.5, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.5, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.62, F.hemY + F.HH * 0.38], [F.cx - F.a * 0.62, F.hemY + F.HH * 0.38]], true, 5);
    fill(p, pts, o.main, F); p.clip(pts, () => p.poly(rrect(F.cx - F.a * 0.3, F.hemY - F.HH * 0.5, F.cx + F.a * 0.3, F.hemY - F.HH * 0.2, 8), mul(o.main, [0.9, 0.9, 0.94]), F.ow * 0.3));
    for (const s of [-1, 1]) p.band([[F.cx + s * F.a * 0.4, F.chinY + F.HH * 0.12], [F.cx + s * F.a * 0.2, F.chinY - 12]], mul(o.main, [0.8, 0.8, 0.85]), F.u * 3.6, F.ow * 0.25);
    ring(p, pts, F); },
  scarf(p, o, F) { const pts = cr([[F.cx - F.a * 0.62, F.chinY - 10], [F.cx + F.a * 0.62, F.chinY - 10], [F.cx + F.a * 0.5, F.chinY + F.HH * 0.14], [F.cx, F.chinY + F.HH * 0.2], [F.cx - F.a * 0.5, F.chinY + F.HH * 0.14]], true, 6);
    fill(p, pts, o.main, F); p.clip(pts, () => { for (let i = -3; i <= 3; i++) p.stroke([[F.cx + i * F.a * 0.18, F.chinY - 20], [F.cx + i * F.a * 0.18, F.chinY + F.HH * 0.3]], F.u * 2.2, o.trim || mul(o.main, [0.7, 0.7, 0.75])); });
    ring(p, pts, F);
    const tail = cr([[F.cx + F.a * 0.2, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.5, F.chinY + F.HH * 0.12], [F.cx + F.a * 0.58, F.chinY + F.HH * 0.62], [F.cx + F.a * 0.3, F.chinY + F.HH * 0.7]], true, 5);
    fill(p, tail, o.main, F); ring(p, tail, F); },
  sash(p, o, F) { p.band([[F.cx - F.a * 0.9, F.chinY + F.HH * 0.1], [F.cx + F.a * 0.9, F.hemY - F.HH * 0.12]], o.main, F.HH * 0.12, F.ow * 0.35); },
};
// ---------------- floor-length robes ----------------
export const ROBE = {
  robe(p, o, F) { const A = F.a, M = o.main;
    const pts = [...cr([[F.cx - A * 0.9, F.chinY - 20], [F.cx + A * 0.9, F.chinY - 20], [F.cx + A * 1.02, F.hemY - F.HH * 0.4]], false, 6), [F.cx + A * 1.3, F.floorY - F.HH * 0.12], [F.cx + A * 1.34, F.floorY - 8], [F.cx + A * 1.28, F.floorY - 2], [F.cx - A * 1.28, F.floorY - 2], [F.cx - A * 1.34, F.floorY - 8], [F.cx - A * 1.3, F.floorY - F.HH * 0.12], [F.cx - A * 1.02, F.hemY - F.HH * 0.4]];
    fill(p, pts, M, F);
    p.clip(pts, () => {
      p.poly([[F.cx - A * 1.5, F.floorY - F.HH * 0.2], [F.cx + A * 1.5, F.floorY - F.HH * 0.2], [F.cx + A * 1.5, F.floorY], [F.cx - A * 1.5, F.floorY]], o.trim || mul(M, [0.6, 0.6, 0.66]), 0);
      p.stroke([[F.cx - A * 1.3, F.floorY - F.HH * 0.2], [F.cx + A * 1.3, F.floorY - F.HH * 0.2]], F.ow * 0.4);
      p.stroke([[F.cx, F.chinY + F.HH * 0.2], [F.cx + A * 0.1, F.floorY]], F.u * 1.6, mul(M, [0.55, 0.55, 0.62]));
      if (o.emblem) emblem(p, o.emblem, F.cx, F.chinY + F.HH * 0.5, F.u * 13, o.accent || "#e6c068", F);
      if (o.pattern === "diamond") for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { const x = F.cx + c * A * 0.45 + (r % 2) * A * 0.22, y = F.hemY + r * F.HH * 0.32; p.poly([[x, y - 14], [x + 12, y], [x, y + 14], [x - 12, y]], o.accent || "#e6c068", 0); }
    });
    // crossed collar: left lapel over right, running to the opposite hip
    const lap = [[F.cx - A * 0.52, F.chinY - 14], [F.cx - A * 0.26, F.chinY - 14], [F.cx + A * 0.48, F.hemY - F.HH * 0.34], [F.cx + A * 0.3, F.hemY - F.HH * 0.3]];
    p.poly(lap, o.collar || o.trim || mul(M, [0.55, 0.55, 0.62]), F.ow * 0.4);
    p.poly([[F.cx + A * 0.52, F.chinY - 14], [F.cx + A * 0.26, F.chinY - 14], [F.cx - A * 0.46, F.hemY - F.HH * 0.4], [F.cx - A * 0.28, F.hemY - F.HH * 0.36]], mul(o.collar || o.trim || mul(M, [0.55, 0.55, 0.62]), [0.9, 0.9, 0.94]), F.ow * 0.4);
    p.band([[F.cx - A * 1.1, F.hemY - F.HH * 0.36], [F.cx + A * 1.1, F.hemY - F.HH * 0.36]], o.sash || o.accent || "#d9a845", F.HH * 0.1, F.ow * 0.35);
    p.poly(rrect(F.cx - F.u * 9, F.hemY - F.HH * 0.36 - F.u * 9, F.cx + F.u * 9, F.hemY - F.HH * 0.36 + F.u * 9, 5), mul(o.sash || o.accent || "#d9a845", [0.85, 0.85, 0.9]), F.ow * 0.3);
    ring(p, pts, F); },
  dress(p, o, F) { const A = F.a, M = o.main;
    const pts = cr([[F.cx - A * 0.9, F.chinY - 20], [F.cx + A * 0.9, F.chinY - 20], [F.cx + A * 0.95, F.hemY - F.HH * 0.3], [F.cx + A * 1.5, F.floorY - F.HH * 0.1], [F.cx - A * 1.5, F.floorY - F.HH * 0.1], [F.cx - A * 0.95, F.hemY - F.HH * 0.3]], true, 8);
    fill(p, pts, M, F);
    p.clip(pts, () => { p.band([[F.cx - A * 1.2, F.hemY - F.HH * 0.3], [F.cx + A * 1.2, F.hemY - F.HH * 0.3]], o.trim || o.accent || "#f4f1ea", F.HH * 0.08, 0);
      p.stroke([[F.cx - A * 1.5, F.floorY - F.HH * 0.2], [F.cx + A * 1.5, F.floorY - F.HH * 0.2]], F.u * 4, o.trim || "#f4f1ea");
      if (o.emblem) emblem(p, o.emblem, F.cx, F.chinY + F.HH * 0.4, F.u * 11, o.accent || "#f4f1ea", F); });
    p.band([[F.cx - A * 0.32, F.chinY - 8], [F.cx, F.chinY + F.HH * 0.12], [F.cx + A * 0.32, F.chinY - 8]], o.trim || "#f4f1ea", F.u * 6, F.ow * 0.3);
    ring(p, pts, F); },
};
// ---------------- cloaks (behind the body) ----------------
export const BACK = {
  cloak(p, o, F) { const A = F.a, pts = cr([[F.cx - A * 0.95, F.chinY - 10], [F.cx + A * 0.95, F.chinY - 10], [F.cx + A * 1.25, F.hemY], [F.cx + A * 1.5, F.floorY - F.HH * 0.15], [F.cx + A * 0.4, F.floorY - F.HH * 0.08], [F.cx - A * 0.4, F.floorY - F.HH * 0.14], [F.cx - A * 1.5, F.floorY - F.HH * 0.1], [F.cx - A * 1.25, F.hemY]], true, 8);
    fill(p, pts, o.main, F); p.clip(pts, () => { p.band([[F.cx - A * 1.6, F.floorY - F.HH * 0.22], [F.cx + A * 1.6, F.floorY - F.HH * 0.18]], o.trim || mul(o.main, [0.65, 0.6, 0.7]), F.HH * 0.1, 0);
      for (let i = -3; i <= 3; i++) p.stroke([[F.cx + i * A * 0.3, F.hemY], [F.cx + i * A * 0.42, F.floorY]], F.u * 1.6, mul(o.main, [0.7, 0.7, 0.78])); });
    ring(p, pts, F); },
  banner_cape(p, o, F) { BACK.cloak(p, { ...o }, F); },
};

// ---------------- headwear (head frame: centre F.hcx,F.hcy; head a,b = F.H.a,F.H.b) ----------------
const dome = (F, top, w, depth, n = 28) => ellPts(F.hcx, F.hcy - F.H.b * top, F.H.a * w, F.H.b * depth, 180, 360, 0, n);
export const HAT = {
  cap(p, o, F) { const H = F.H, M = o.main, y0 = F.hcy - H.b * 0.42;
    const body = [...ellPts(F.hcx, y0, H.a * 1.03, H.b * 0.62, 180, 360, 0, 40)];
    fill(p, body, M, F); p.clip(body, () => p.stroke(ellPts(F.hcx - H.a * 0.3, y0 - H.b * 0.28, H.a * 0.3, H.b * 0.2, 200, 300, 0, 14), F.u * 5, "#ffffff55")); ring(p, body, F);
    const brim = cr([[F.hcx - H.a * 0.95, y0 - 4], [F.hcx + H.a * 0.95, y0 - 4], [F.hcx + H.a * 0.8, y0 + H.b * 0.12], [F.hcx, y0 + H.b * 0.2], [F.hcx - H.a * 0.8, y0 + H.b * 0.12]], true, 6);
    fill(p, brim, mul(M, [0.82, 0.82, 0.88]), F); ring(p, brim, F);
    if (o.emblem) emblem(p, o.emblem, F.hcx, y0 - H.b * 0.3, F.u * 10, o.accent || "#e6c068", F); },
  officer_cap(p, o, F) { const H = F.H, M = o.main, y0 = F.hcy - H.b * 0.5;
    const body = cr([[F.hcx - H.a * 1.0, y0 + H.b * 0.04], [F.hcx - H.a * 1.04, y0 - H.b * 0.35], [F.hcx - H.a * 0.8, y0 - H.b * 0.62], [F.hcx + H.a * 0.8, y0 - H.b * 0.62], [F.hcx + H.a * 1.04, y0 - H.b * 0.35], [F.hcx + H.a * 1.0, y0 + H.b * 0.04]], true, 7);
    fill(p, body, M, F); p.clip(body, () => p.band([[F.hcx - H.a * 1.2, y0 - H.b * 0.02], [F.hcx + H.a * 1.2, y0 - H.b * 0.02]], o.trim || mul(M, [0.55, 0.55, 0.62]), H.b * 0.14, 0)); ring(p, body, F);
    const vis = cr([[F.hcx - H.a * 0.78, y0 + H.b * 0.04], [F.hcx + H.a * 0.78, y0 + H.b * 0.04], [F.hcx + H.a * 0.62, y0 + H.b * 0.2], [F.hcx, y0 + H.b * 0.26], [F.hcx - H.a * 0.62, y0 + H.b * 0.2]], true, 6);
    fill(p, vis, "#2a2430", F); ring(p, vis, F);
    emblem(p, o.emblem || "crest", F.hcx, y0 - H.b * 0.2, F.u * 10, o.accent || "#e6c068", F); },
  crown_beads(p, o, F) { const H = F.H, y0 = F.hcy - H.b * 0.72, M = o.main || "#1f1a2a", G = o.accent || "#d9a845";
    const capb = ellPts(F.hcx, y0 + H.b * 0.25, H.a * 0.78, H.b * 0.34, 180, 360, 0, 30); fill(p, capb, mul(M, [1.25, 1.2, 1.3]), F); ring(p, capb, F);
    for (let i = 0; i < 11; i++) { const x = F.hcx - H.a * 0.74 + i * H.a * 1.48 / 10, len = H.b * (0.45 + 0.04 * (i % 2)); p.stroke([[x, y0 - H.b * 0.12], [x, y0 - H.b * 0.12 + len]], F.u * 1.4, "#d8d2c0");
      for (let k = 1; k <= 5; k++) p.ell(x, y0 - H.b * 0.12 + len * k / 5.4, F.u * 3.4, F.u * 3.4, k % 2 ? "#f4efe2" : "#7ad0c0", F.ow * 0.15); }
    const board = [[F.hcx - H.a * 0.95, y0 - H.b * 0.14], [F.hcx + H.a * 0.95, y0 - H.b * 0.14], [F.hcx + H.a * 1.08, y0 - H.b * 0.3], [F.hcx - H.a * 1.08, y0 - H.b * 0.3]];
    p.poly(board, M, F.ow * 0.8); p.stroke([[F.hcx - H.a * 0.95, y0 - H.b * 0.15], [F.hcx + H.a * 0.95, y0 - H.b * 0.15]], F.u * 2.6, G); p.stroke([[F.hcx - H.a * 1.06, y0 - H.b * 0.29], [F.hcx + H.a * 1.06, y0 - H.b * 0.29]], F.u * 2, G); },
  topknot(p, o, F) { const H = F.H, hair = o.main || "#2b211c", y0 = F.hcy - H.b * 0.88;
    const cap = ellPts(F.hcx, F.hcy - H.b * 0.35, H.a * 1.02, H.b * 0.74, 188, 352, 0, 44); fill(p, cap, hair, F); ring(p, cap, F);
    const bun = ellPts(F.hcx, y0 - H.b * 0.14, H.a * 0.3, H.b * 0.26, 0, 360, 0, 28); fill(p, bun, hair, F); ring(p, bun, F);
    p.band([[F.hcx - H.a * 0.52, y0 - H.b * 0.2], [F.hcx + H.a * 0.52, y0 - H.b * 0.1]], o.accent || "#d9a845", F.u * 3.4, F.ow * 0.28, "round"); },
  official_cap(p, o, F) { const H = F.H, M = o.main || "#1f1a2a", G = o.accent || "#d9a845";
    HAT.topknot(p, { main: o.hair || "#2b211c", accent: G }, F);
    const y0 = F.hcy - H.b * 0.98, c = [[F.hcx - H.a * 0.55, y0 + H.b * 0.04], [F.hcx - H.a * 0.5, y0 - H.b * 0.22], [F.hcx + H.a * 0.5, y0 - H.b * 0.22], [F.hcx + H.a * 0.55, y0 + H.b * 0.04]];
    p.poly(c, M, F.ow * 0.7); p.stroke([[F.hcx - H.a * 0.55, y0 - H.b * 0.04], [F.hcx + H.a * 0.55, y0 - H.b * 0.04]], F.u * 3, G); },
  helmet(p, o, F) { const H = F.H, M = o.main || "#aeb6bf", pl = o.plume || "#d2372f", y0 = F.hcy - H.b * 0.4;
    const crest = cr([[F.hcx - H.a * 0.1, y0 - H.b * 0.62], [F.hcx + H.a * 0.1, y0 - H.b * 0.62], [F.hcx + H.a * 0.5, y0 - H.b * 1.18], [F.hcx + H.a * 0.9, y0 - H.b * 1.0], [F.hcx + H.a * 0.7, y0 - H.b * 0.7], [F.hcx + H.a * 0.25, y0 - H.b * 0.55]], true, 6);
    fill(p, crest, pl, F); ring(p, crest, F);
    const bowl = ellPts(F.hcx, y0, H.a * 1.06, H.b * 0.7, 180, 360, 0, 48); fill(p, bowl, M, F);
    p.clip(bowl, () => p.stroke(ellPts(F.hcx - H.a * 0.3, y0 - H.b * 0.34, H.a * 0.28, H.b * 0.2, 200, 300, 0, 14), F.u * 5, "#ffffff77")); ring(p, bowl, F);
    p.band([[F.hcx - H.a * 1.06, y0], [F.hcx + H.a * 1.06, y0]], o.accent || "#d9a845", H.b * 0.11, F.ow * 0.4, "round");
    for (const s of [-1, 1]) { const q = [[F.hcx + s * H.a * 0.8, y0], [F.hcx + s * H.a * 1.08, y0], [F.hcx + s * H.a * 1.04, y0 + H.b * 0.5], [F.hcx + s * H.a * 0.86, y0 + H.b * 0.58]]; fill(p, q, M, F); p.poly(q, null, F.ow * 0.6); } },
  hood(p, o, F) { const H = F.H, M = o.main, g = p.g, outer = blobPts(F.hcx, F.hcy - H.b * 0.04, { ...H, a: H.a * 1.2, b: H.b * 1.16, nTop: 1.6 });
    fill(p, outer, M, F); ring(p, outer, F);
    g.save(); g.globalCompositeOperation = "destination-out"; const hole = blobPts(F.hcx, F.hcy + H.b * 0.06, { ...H, a: H.a * 0.9, b: H.b * 0.88 }); p.path(hole, true); g.fill(); g.restore();
    p.inkRing(hole, F.ow * 0.8, F.thick); },
  straw(p, o, F) { const H = F.H, y0 = F.hcy - H.b * 0.5, M = o.main || "#e2c27a";
    const dm = ellPts(F.hcx, y0 - H.b * 0.05, H.a * 0.7, H.b * 0.55, 180, 360, 0, 36); fill(p, dm, M, F); ring(p, dm, F);
    const brim = ellPts(F.hcx, y0 + H.b * 0.02, H.a * 1.55, H.b * 0.2, 0, 360, 0, 48); fill(p, brim, mul(M, [0.95, 0.9, 0.85]), F); ring(p, brim, F);
    p.band([[F.hcx - H.a * 0.72, y0 - H.b * 0.04], [F.hcx + H.a * 0.72, y0 - H.b * 0.04]], o.trim || "#c0353a", H.b * 0.12, F.ow * 0.3); },
  beanie(p, o, F) { const H = F.H, y0 = F.hcy - H.b * 0.4, M = o.main;
    const bd = ellPts(F.hcx, y0, H.a * 1.05, H.b * 0.7, 180, 360, 0, 40); fill(p, bd, M, F); ring(p, bd, F);
    const fold = [[F.hcx - H.a * 1.05, y0 - H.b * 0.02], [F.hcx + H.a * 1.05, y0 - H.b * 0.02], [F.hcx + H.a * 1.0, y0 + H.b * 0.17], [F.hcx - H.a * 1.0, y0 + H.b * 0.17]];
    fill(p, fold, mul(M, [0.85, 0.85, 0.9]), F); p.poly(fold, null, F.ow * 0.7);
    p.ell(F.hcx, y0 - H.b * 0.74, F.u * 11, F.u * 11, o.trim || "#f4f1ea", F.ow * 0.5); },
  tophat(p, o, F) { const H = F.H, y0 = F.hcy - H.b * 0.62, M = o.main || "#2a2530";
    const tube = cr([[F.hcx - H.a * 0.62, y0], [F.hcx - H.a * 0.58, y0 - H.b * 0.8], [F.hcx + H.a * 0.58, y0 - H.b * 0.8], [F.hcx + H.a * 0.62, y0]], true, 5); fill(p, tube, M, F); ring(p, tube, F);
    p.clip(tube, () => p.poly([[F.hcx - H.a, y0 - H.b * 0.18], [F.hcx + H.a, y0 - H.b * 0.18], [F.hcx + H.a, y0 - H.b * 0.02], [F.hcx - H.a, y0 - H.b * 0.02]], o.trim || "#c0353a", 0));
    const brim = ellPts(F.hcx, y0 + H.b * 0.02, H.a * 1.1, H.b * 0.16, 0, 360, 0, 40); fill(p, brim, M, F); ring(p, brim, F); },
};
// ---------------- face accessories ----------------
export const FACEWEAR = {
  glasses(p, o, F) { const H = F.H, y = F.hcy - H.b * 0.02, r = H.a * 0.26, g = p.g, col = o.main || "#241726";
    for (const s of [-1, 1]) { p.ell(F.hcx + s * H.a * 0.32, y, r, r, null, 0); p.stroke(ellPts(F.hcx + s * H.a * 0.32, y, r, r, 0, 360, 0, 32), F.u * 3, col); }
    p.stroke([[F.hcx - H.a * 0.32 + r, y], [F.hcx + H.a * 0.32 - r, y - F.u * 1]], F.u * 2.6, col);
    for (const s of [-1, 1]) p.stroke([[F.hcx + s * (H.a * 0.32 + r), y], [F.hcx + s * H.a * 0.98, y - F.u * 3]], F.u * 2.6, col);
    g.save(); g.globalAlpha = 0.18; for (const s of [-1, 1]) p.ell(F.hcx + s * H.a * 0.32, y, r * 0.95, r * 0.95, "#bfe6ff", 0); g.restore(); },
  headset(p, o, F) { const H = F.H, col = o.main || "#2f3340", acc = o.accent || "#4aa3ff";
    p.stroke(ellPts(F.hcx, F.hcy - H.b * 0.05, H.a * 1.02, H.b * 1.02, 195, 345, 0, 36), F.u * 7, INK); p.stroke(ellPts(F.hcx, F.hcy - H.b * 0.05, H.a * 1.02, H.b * 1.02, 195, 345, 0, 36), F.u * 4.4, col);
    for (const s of [-1, 1]) { p.poly(rrect(F.hcx + s * H.a * 1.0 - F.u * 9, F.hcy - H.b * 0.14, F.hcx + s * H.a * 1.0 + F.u * 9, F.hcy + H.b * 0.3, F.u * 7), col, F.ow * 0.5); p.ell(F.hcx + s * H.a * 1.0, F.hcy + H.b * 0.08, F.u * 4, F.u * 7, acc, 0); }
    p.stroke(cr([[F.hcx + H.a * 1.0, F.hcy + H.b * 0.3], [F.hcx + H.a * 0.9, F.hcy + H.b * 0.7], [F.hcx + H.a * 0.4, F.hcy + H.b * 0.78]], false, 8), F.u * 2.6, col); p.ell(F.hcx + H.a * 0.38, F.hcy + H.b * 0.78, F.u * 5, F.u * 4, col, F.ow * 0.3); },
  headband(p, o, F) { const H = F.H, y = F.hcy - H.b * 0.5; p.band([[F.hcx - H.a * 1.03, y + H.b * 0.04], [F.hcx, y - H.b * 0.04], [F.hcx + H.a * 1.03, y + H.b * 0.04]], o.main || "#d9a845", H.b * 0.12, F.ow * 0.3, "round"); if (o.emblem) emblem(p, o.emblem, F.hcx, y - H.b * 0.01, F.u * 6, o.accent || "#f4f1ea", F); },
  eyepatch(p, o, F) { const H = F.H, x = F.hcx + H.a * 0.32, y = F.hcy - H.b * 0.02; p.band([[F.hcx - H.a, F.hcy - H.b * 0.38], [F.hcx + H.a, F.hcy - H.b * 0.12]], "#241726", F.u * 2.4, 0); p.ell(x, y, H.a * 0.24, H.a * 0.22, "#241726", F.ow * 0.2); },
};
export const KINDS = { torso: TORSO, over: OVER, robe: ROBE, back: BACK, hat: HAT, face: FACEWEAR };
