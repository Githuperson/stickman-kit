// Things that float over a character's head: number badges, ranking crowns, "+$1" coin pops, big words, emotes.
// Drawn as camera-facing sprites on top of the picture, so they stay readable in any light.
import * as THREE from "three";

export type TagSpec = { f: number; until?: number; text?: string; style: "ring" | "burst" | "crown" | "big" | "coins" | "emote"; color?: string; scale?: number };

const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const label = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, fill: string, stroke = "#16161c", maxW = 9999) => {
  g.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
  while (g.measureText(s).width > maxW && size > 20) g.font = `900 ${(size -= 6)}px "Arial Black", Arial, sans-serif`;
  g.lineWidth = size * 0.18; g.strokeStyle = stroke; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y);
};
const sprite = (map: THREE.Texture, w: number, h: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false, fog: false, toneMapped: false, transparent: true }));
  s.scale.set(w, h, 1); s.renderOrder = 20;
  return s;
};

const coin = () => canvas(128, 128, (g) => {
  g.fillStyle = "#f5b81c"; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#8a5a08"; g.lineWidth = 8; g.stroke(); label(g, "$", 64, 68, 76, "#fff0b0", "#8a5a08");
});

/** builds the sprite group for one tag; update(local frame) animates it. The group's origin is just above the head. */
export const buildTag = (t: TagSpec) => {
  const g = new THREE.Group(), k = t.scale ?? 1;
  const parts: { s: THREE.Sprite; i: number }[] = [];
  const push = (s: THREE.Sprite, i = 0) => { g.add(s); parts.push({ s, i }); };
  if (t.style === "ring" || t.style === "burst") {
    const color = t.color ?? (t.style === "ring" ? "#2fae5a" : "#d8303a");
    push(sprite(canvas(256, 256, (c) => {
      c.fillStyle = color; c.beginPath();
      const n = t.style === "burst" ? 24 : 1;
      if (n === 1) c.arc(128, 128, 118, 0, Math.PI * 2);
      else for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = i % 2 ? 102 : 126; c[i ? "lineTo" : "moveTo"](128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
      c.fill(); c.fillStyle = "#f6fff6"; c.beginPath(); c.arc(128, 128, 88, 0, Math.PI * 2); c.fill();
      label(c, t.text ?? "", 128, 134, 92, color, "#ffffff", 150);
    }), 1.25 * k, 1.25 * k));
  }
  if (t.style === "crown") {
    push(sprite(canvas(512, 192, (c) => {
      c.fillStyle = t.color ?? "#6a3ac0"; c.strokeStyle = "#f5c020"; c.lineWidth = 12; c.beginPath(); c.roundRect(40, 74, 432, 108, 34); c.fill(); c.stroke();
      c.fillStyle = "#ffd030"; c.strokeStyle = "#8a5a08"; c.lineWidth = 7; c.beginPath();
      [[196, 76], [186, 14], [224, 46], [256, 6], [288, 46], [326, 14], [316, 76]].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fill(); c.stroke();
      label(c, t.text ?? "", 256, 132, 76, "#ffffff", "#2a1458", 390);
    }), 3.4 * k, 1.28 * k));
  }
  if (t.style === "big") {
    push(sprite(canvas(768, 192, (c) => label(c, t.text ?? "", 384, 100, 140, t.color ?? "#ffd830", "#16161c", 730)), 4.6 * k, 1.15 * k));
  }
  if (t.style === "emote") {
    push(sprite(canvas(128, 128, (c) => label(c, t.text ?? "!", 64, 70, 100, t.color ?? "#ffffff")), 1.3 * k, 1.3 * k));
  }
  if (t.style === "coins") {
    const tx = coin(), txt = canvas(256, 128, (c) => label(c, t.text ?? "+$1", 128, 66, 76, "#ffe040", "#5a3a04", 240));
    for (let i = 0; i < 6; i++) {
      const s = sprite(tx, 0.55 * k, 0.55 * k); push(s, i);
      if (i < 2) push(sprite(txt, 1.5 * k, 0.75 * k), 10 + i);
    }
  }
  const update = (local: number) => {
    const age = local - t.f;
    g.visible = age >= 0 && (t.until === undefined || local < t.until);
    if (!g.visible) return;
    const pop = age >= 6 ? 1 : 1 + 2.7 * Math.pow(age / 6 - 1, 3) + 1.7 * Math.pow(age / 6 - 1, 2); // back-out
    g.scale.setScalar(Math.max(0.05, pop));
    if (t.style !== "coins") return;
    g.scale.setScalar(1);
    for (const { s, i } of parts) {
      if (i >= 10) { const u = ((age + (i - 10) * 9) % 24) / 24; s.position.set((i - 10) * 0.9 - 0.3, u * 1.5, 0); (s.material as THREE.SpriteMaterial).opacity = u < 0.7 ? 1 : (1 - u) / 0.3; }
      else { const u = ((age + i * 4) % 26) / 26, a = (i / 6) * Math.PI * 2; s.position.set(Math.cos(a) * (0.6 + u * 1.3), -0.6 + Math.sin(a) * 0.5 + u * 1.2, Math.sin(a) * 0.4); (s.material as THREE.SpriteMaterial).opacity = 1 - u * u; }
    }
  };
  update(0);
  return { object: g, update };
};
