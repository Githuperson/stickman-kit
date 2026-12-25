// Prop kit: furniture, vehicles, buildings and street objects made from simple solids, in studs (an avatar is 5.2 tall).
// Every prop stands on y = 0, faces +Z, and is a pure function of its parameters (no randomness unless seeded).
import * as THREE from "three";
import { Registry } from "../core/registry";
import { rng } from "../core/rng";

export type PropParams = { color?: string; color2?: string; text?: string; w?: number; h?: number; d?: number; seed?: number; textColor?: string };
export type PropBuilder = (p: PropParams) => THREE.Object3D;
export const props = new Registry<PropBuilder>("prop");

const mats = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (color: string, roughness = 0.75) => {
  // a fresh material per call keeps Engine.release() safe
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
};
export const box = (g: THREE.Object3D, color: string, size: [number, number, number], pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat(color));
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
};
export const cyl = (g: THREE.Object3D, color: string, r0: number, r1: number, h: number, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], seg = 24) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(color));
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
};
export const ball = (g: THREE.Object3D, color: string, r: number, pos: [number, number, number]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat(color, 0.6));
  m.position.set(...pos); m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
};
/** a flat plate with text on its front face; "\n" starts a new line */
export const sign = (g: THREE.Object3D, text: string, w: number, h: number, pos: [number, number, number], bg = "#1f3f8a", fg = "#ffd84a") => {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = Math.max(64, Math.round((1024 * h) / w));
  const x = c.getContext("2d")!;
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  const lines = text.split("\n");
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
  let size = Math.floor((c.height / lines.length) * 0.72);
  const fit = () => { x.font = `900 ${size}px Arial, sans-serif`; return Math.max(...lines.map((l) => x.measureText(l).width)) <= c.width * 0.92; };
  while (!fit() && size > 12) size -= 4;
  lines.forEach((l, i) => x.fillText(l, c.width / 2, (c.height * (i + 0.5)) / lines.length));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  m.position.set(...pos);
  g.add(m);
  return m;
};

const add = (name: string, build: (g: THREE.Group, p: PropParams) => void) =>
  props.add(name, (p) => { const g = new THREE.Group(); build(g, p); return g; });

const wheels = (g: THREE.Group, xs: number[], halfW: number, r: number) => {
  for (const x of xs) for (const s of [-1, 1]) { cyl(g, "#17171c", r, r, 0.6, [x, r, s * halfW], [Math.PI / 2, 0, 0]); cyl(g, "#9aa0a8", r * 0.45, r * 0.45, 0.64, [x, r, s * halfW], [Math.PI / 2, 0, 0]); }
};
const windowsRow = (g: THREE.Group, x0: number, x1: number, n: number, y: number, z: number, h: number) => {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) box(g, "#5d7f9e", [w * 0.8, h, 0.08], [x0 + w * (i + 0.5), y, s * z]);
};
// vehicles drive along X: front toward +X
add("bus", (g, p) => {
  const c = p.color ?? "#f5b81c";
  box(g, c, [18, 6.4, 7], [-1, 4.8, 0]); box(g, c, [3, 3.2, 6.4], [9.5, 3.2, 0]); box(g, "#f4f2ee", [18, 0.3, 6.6], [-1, 8.15, 0]);
  box(g, "#1d1d22", [21.2, 0.5, 7.1], [0.5, 2.4, 0]); box(g, "#1d1d22", [18.1, 0.25, 7.08], [-1, 4.2, 0]);
  windowsRow(g, -9.5, 6, 6, 6.2, 3.52, 1.8); box(g, "#5d7f9e", [0.1, 2.2, 5.6], [8.05, 6.2, 0]);
  for (const s of [-1, 1]) { const m = sign(g, p.text ?? "SCHOOL BUS", 8, 0.9, [-1, 7.6, s * 3.55], c, "#17171c"); if (s < 0) m.rotation.y = Math.PI; }
  wheels(g, [-6.5, 7.5], 3.4, 1.5);
});
add("car", (g, p) => {
  const c = p.color ?? "#c8332c";
  box(g, c, [10, 2.2, 5], [0, 2, 0]); box(g, c, [5.4, 2, 4.8], [-0.8, 4.1, 0]);
  windowsRow(g, -3.3, 1.7, 2, 4.2, 2.42, 1.3); box(g, "#5d7f9e", [0.1, 1.4, 4.2], [1.95, 4.1, 0]);
  box(g, "#fff3b0", [0.1, 0.5, 4], [5.03, 2.3, 0]); wheels(g, [-3.2, 3.2], 2.4, 1.1);
});
add("truck", (g, p) => {
  const c = p.color ?? "#3b5ea8";
  box(g, c, [13, 6.5, 6], [-3, 5.4, 0]); box(g, "#e8e6e0", [4.5, 4.6, 5.6], [6.3, 4.2, 0]); box(g, "#5d7f9e", [0.1, 1.8, 4.8], [8.6, 5.2, 0]);
  box(g, "#1d1d22", [19, 0.6, 4], [0, 1.9, 0]); wheels(g, [-7, -3.5, 6.5], 2.9, 1.4);
});
add("bike", (g, p) => {
  const c = p.color ?? "#ff7ab8";
  for (const x of [-1.4, 1.4]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.16, 8, 24), mat("#f2f2f2")); t.position.set(x, 1, 0); t.castShadow = true; g.add(t); }
  box(g, c, [2.8, 0.25, 0.25], [0, 1.5, 0]); box(g, c, [0.25, 1.4, 0.25], [1.3, 2, 0]); box(g, c, [0.25, 0.25, 1.4], [1.3, 2.7, 0]); box(g, "#222228", [0.8, 0.25, 0.5], [-0.7, 2.1, 0]); box(g, "#f4f2ee", [0.9, 0.7, 1.1], [2, 2.2, 0]);
});

add("house", (g, p) => {
  const w = p.w ?? 14, h = p.h ?? 11, d = p.d ?? 10, c = p.color ?? "#d8c4a0";
  box(g, c, [w, h, d], [0, h / 2, 0]);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 3), mat(p.color2 ?? "#7a3b4a"));
  roof.rotation.z = Math.PI / 2; roof.rotation.order = "XYZ";
  const rg = new THREE.Group(); rg.add(roof); roof.scale.set(3.4, w + 1.2, d * 0.62); rg.position.set(0, h + 1.65, 0); roof.castShadow = true; g.add(rg);
  box(g, "#4a3326", [2.6, 4.6, 0.2], [0, 2.3, d / 2 + 0.05]); box(g, "#f4f2ee", [3.4, 0.4, 0.8], [0, 4.9, d / 2 + 0.2]);
  for (const x of [-w * 0.3, w * 0.3]) for (const y of h > 9 ? [2.8, h - 2.6] : [3]) {
    box(g, "#f4f2ee", [3, 2.6, 0.15], [x, y, d / 2 + 0.04]); box(g, "#47617e", [2.5, 2.1, 0.18], [x, y, d / 2 + 0.08]);
    box(g, "#f4f2ee", [0.14, 2.1, 0.2], [x, y, d / 2 + 0.1]); box(g, "#f4f2ee", [2.5, 0.14, 0.2], [x, y, d / 2 + 0.1]);
  }
});
add("building", (g, p) => {   // school, shop, office: flat roof, rows of windows, optional name board
  const w = p.w ?? 40, h = p.h ?? 16, d = p.d ?? 10, c = p.color ?? "#b4553f";
  box(g, c, [w, h, d], [0, h / 2, 0]); box(g, p.color2 ?? "#f0e8da", [w + 1, 0.9, d + 1], [0, h + 0.45, 0]);
  const n = Math.max(2, Math.floor(w / 5));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w / n) * (i + 0.5);
    for (let y = 3.2; y < h - 2; y += 5) if (!(Math.abs(x) < 4 && y < 5)) { box(g, "#f4f2ee", [2.8, 3, 0.15], [x, y, d / 2 + 0.04]); box(g, "#4d6c8c", [2.4, 2.6, 0.18], [x, y, d / 2 + 0.08]); }
  }
  box(g, "#3a2a22", [5.4, 6, 0.2], [0, 3, d / 2 + 0.06]);
  if (p.text) sign(g, p.text, Math.min(w * 0.7, 20), 2.4, [0, Math.min(h - 1.6, 8.2), d / 2 + 0.3], "#f0e8da", "#3a2a22");
});
add("bank", (g, p) => {
  box(g, "#f2efe6", [28, 1.2, 14], [0, 0.6, 0]); box(g, "#e8e2d2", [24, 12, 9], [0, 7, -2]);
  for (let i = -4; i <= 4; i += 1) if (i !== 0) cyl(g, "#fbfaf5", 0.7, 0.8, 11, [i * 2.8, 6.7, 4]);
  box(g, "#d9b84a", [27, 1, 12], [0, 12.7, 0]); box(g, "#f2efe6", [14, 6, 8], [0, 16.2, -1]);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#e0b020", roughness: 0.3, metalness: 0.4 }));
  dome.position.set(0, 19.2, -1); g.add(dome);
  box(g, "#2a2018", [4, 7, 0.2], [0, 4.7, 2.6]); sign(g, p.text ?? "BANK", 10, 1.4, [0, 12.7, 6.1], "#d9b84a", "#4a3410");
});

add("tree", (g, p) => { const h = p.h ?? 9; cyl(g, "#8a5a36", 0.55, 0.7, h * 0.65, [0, h * 0.325, 0]); ball(g, p.color ?? "#4fae3c", h * 0.34, [0, h * 0.85, 0]); ball(g, p.color ?? "#58b843", h * 0.24, [h * 0.22, h * 0.68, 0.4]); ball(g, p.color ?? "#46a034", h * 0.23, [-h * 0.22, h * 0.7, -0.3]); });
add("blossomTree", (g, p) => props.get("tree")({ ...p, color: p.color ?? "#f2a8c8" }).children.slice().forEach((m) => g.add(m)));
add("bush", (g, p) => { for (const [x, r] of [[-1, 0.9], [0.2, 1.2], [1.4, 0.85]]) ball(g, p.color ?? "#4a9a38", r, [x, r * 0.7, 0]); });
add("fence", (g, p) => { const w = p.w ?? 16, c = p.color ?? "#f4f2ee"; box(g, c, [w, 0.3, 0.2], [0, 1, 0]); box(g, c, [w, 0.3, 0.2], [0, 2.2, 0]); for (let x = -w / 2; x <= w / 2; x += 1) box(g, c, [0.45, 2.9, 0.25], [x, 1.45, 0]); });
add("chainFence", (g, p) => { const w = p.w ?? 30, h = p.h ?? 8, c = p.color ?? "#9aa0a8"; for (let x = -w / 2; x <= w / 2; x += 1.4) cyl(g, c, 0.04, 0.04, h, [x, h / 2, 0], [0, 0, 0], 6); for (let y = 0.6; y <= h; y += 1.4) box(g, c, [w, 0.07, 0.07], [0, y, 0]); });
add("lamp", (g) => { cyl(g, "#2a2a30", 0.18, 0.24, 10, [0, 5, 0]); ball(g, "#fff2b8", 0.6, [0, 10.4, 0]); });
add("mailbox", (g, p) => { box(g, "#8a5a36", [0.35, 2.6, 0.35], [0, 1.3, 0]); box(g, p.color ?? "#2c5fb8", [1.1, 1, 1.8], [0, 3, 0]); });
add("hedge", (g, p) => box(g, p.color ?? "#3f8c34", [p.w ?? 10, p.h ?? 2.4, 1.4], [0, (p.h ?? 2.4) / 2, 0]));

add("table", (g, p) => { const w = p.w ?? 6, d = p.d ?? 3.4, c = p.color ?? "#a5662f"; box(g, c, [w, 0.3, d], [0, 2.25, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, c, [0.35, 2.1, 0.35], [x * (w / 2 - 0.4), 1.05, z * (d / 2 - 0.4)]); });
add("chair", (g, p) => { const c = p.color ?? "#2f7fd0"; box(g, c, [2, 0.25, 1.8], [0, 1.4, 0]); box(g, c, [2, 2.2, 0.25], [0, 2.6, -0.9]); for (const x of [-0.85, 0.85]) for (const z of [-0.75, 0.75]) box(g, "#555a62", [0.18, 1.4, 0.18], [x, 0.7, z]); });
add("desk", (g, p) => { const c = p.color ?? "#c99a5a"; box(g, c, [4.2, 0.25, 2.4], [0, 2.3, 0]); for (const x of [-1.9, 1.9]) box(g, "#6a7078", [0.2, 2.2, 2], [x, 1.1, 0]); });
add("teacherDesk", (g, p) => { const c = p.color ?? "#7c4a26"; box(g, c, [8, 0.35, 3.4], [0, 2.6, 0]); box(g, c, [7.6, 2.5, 0.25], [0, 1.25, 1.4]); for (const x of [-3.7, 3.7]) box(g, c, [0.3, 2.5, 3], [x, 1.25, 0]); box(g, "#e8c040", [2.4, 0.18, 0.1], [1.5, 1.9, 1.55]); });
add("bed", (g, p) => { const c = p.color ?? "#3b6fc4"; box(g, "#8a5a36", [6, 1, 10], [0, 0.7, 0]); box(g, "#f4f2ee", [5.6, 0.8, 9.6], [0, 1.6, 0]); box(g, c, [5.8, 0.4, 6.4], [0, 2.15, 1.5]); box(g, "#ffffff", [3.6, 0.6, 1.8], [0, 2.3, -3.6]); box(g, "#8a5a36", [6, 4, 0.5], [0, 2, -5.1]); });
add("sofa", (g, p) => { const c = p.color ?? "#3a9a8a"; box(g, c, [9, 1.4, 3.6], [0, 0.9, 0]); box(g, c, [9, 2.6, 0.9], [0, 2.4, -1.5]); for (const x of [-4.6, 4.6]) box(g, c, [0.9, 2.2, 3.6], [x, 1.5, 0]); });
add("wardrobe", (g, p) => { const c = p.color ?? "#8a5a36"; box(g, c, [5, 9, 2], [0, 4.5, 0]); box(g, "#5a3820", [0.12, 8.4, 0.1], [0, 4.5, 1.02]); for (const x of [-0.4, 0.4]) ball(g, "#e8c040", 0.18, [x, 4.5, 1.1]); });
add("shelf", (g, p) => { const r = rng(p.seed ?? 7); box(g, p.color ?? "#8a5a36", [8, 7, 1.2], [0, 3.5, 0]); const cols = ["#d83a3a", "#2f7fd0", "#f2c230", "#4fae3c", "#8a4ac0", "#f4f2ee"]; for (const y of [0.9, 3, 5.1]) { let x = -3.6; while (x < 3.5) { const w = 0.3 + r() * 0.35; box(g, cols[Math.floor(r() * cols.length)], [w, 1.3 + r() * 0.4, 0.3], [x + w / 2, y + 0.75, 0.55]); x += w + 0.07; } } });
add("locker", (g, p) => { const n = Math.max(1, Math.round((p.w ?? 12) / 2)); const c = p.color ?? "#3f8fd8"; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2; box(g, c, [1.92, 8, 1.2], [x, 4, 0]); for (let k = 0; k < 4; k++) box(g, "#1f4a78", [1.1, 0.09, 0.05], [x, 6.6 - k * 0.28, 0.62]); box(g, "#e8e8ee", [0.16, 0.5, 0.12], [x + 0.65, 4, 0.66]); } });
add("board", (g, p) => { const w = p.w ?? 14, h = p.h ?? 6; box(g, "#8a5a36", [w + 0.6, h + 0.6, 0.2], [0, h / 2 + 2.6, -0.12]); sign(g, p.text ?? "", w, h, [0, h / 2 + 2.6, 0.02], p.color ?? "#1f5a44", p.textColor ?? "#ffffff"); });
add("banner", (g, p) => { const w = p.w ?? 16, h = p.h ?? 4, y = 9; sign(g, p.text ?? "CONGRATS!", w, h, [0, y, 0], p.color ?? "#20308a", p.textColor ?? "#ffd84a"); });
add("poster", (g, p) => { sign(g, p.text ?? "NOVA\nRUSH", p.w ?? 3, p.h ?? 4, [0, 6.4, 0], p.color ?? "#232a5a", p.textColor ?? "#ffffff"); });
add("scoreboard", (g, p) => { cyl(g, "#2a2a30", 0.3, 0.3, 7, [0, 3.5, 0]); box(g, "#14141a", [12.4, 6.4, 0.6], [0, 10, 0]); sign(g, p.text ?? "HOME   AWAY\n0      0", 12, 6, [0, 10, 0.32], "#101016", p.textColor ?? "#ff5a50"); });
add("window", (g, p) => { const w = p.w ?? 7, h = p.h ?? 5; box(g, "#f4f2ee", [w + 0.5, h + 0.5, 0.15], [0, 6, 0]); box(g, p.color ?? "#9fd4ff", [w, h, 0.18], [0, 6, 0.03]); box(g, "#f4f2ee", [0.2, h, 0.2], [0, 6, 0.08]); box(g, "#f4f2ee", [w, 0.2, 0.2], [0, 6, 0.08]); });
add("door", (g, p) => { box(g, "#f4f2ee", [4.6, 8.4, 0.15], [0, 4.2, 0]); box(g, p.color ?? "#b98a5a", [4, 8, 0.2], [0, 4, 0.05]); ball(g, "#e8c040", 0.22, [1.4, 3.8, 0.25]); });

add("balloonArch", (g, p) => { const cols = ["#e83a4a", "#f5b81c", "#2f9fe8", "#c04ac8", "#f4f2ee", "#f25a9a"]; const R = (p.w ?? 14) / 2; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI; ball(g, cols[i % cols.length], 0.85, [Math.cos(a) * R, 1.5 + Math.sin(a) * (p.h ?? 8), (i % 2) * 0.5]); } });
add("balloons", (g) => { const cols = ["#e83a4a", "#f5b81c", "#2f9fe8", "#f25a9a"]; cols.forEach((c, i) => { const x = (i - 1.5) * 0.8, y = 6.5 + (i % 2) * 1.1; ball(g, c, 0.7, [x, y, 0]); cyl(g, "#dddddd", 0.025, 0.025, y, [x * 0.5, y / 2, 0], [0, 0, -x * 0.07], 4); }); });
add("bunting", (g, p) => { const w = p.w ?? 30, y = p.h ?? 11, cols = ["#e83a4a", "#f5b81c", "#2f9fe8", "#4fae3c"]; const n = Math.floor(w / 1.4); for (let i = 0; i <= n; i++) { const x = -w / 2 + (w / n) * i, sag = Math.sin((i / n) * Math.PI * 3) * 0.5; box(g, cols[i % 4], [0.7, 0.7, 0.06], [x, y - Math.abs(sag), 0], [0, 0, Math.PI / 4]); } });
add("pancakes", (g) => { cyl(g, "#f4f2ee", 1.2, 1.2, 0.12, [0, 0.06, 0]); for (let i = 0; i < 3; i++) cyl(g, i % 2 ? "#e89a3a" : "#d88428", 0.85, 0.85, 0.24, [0, 0.24 + i * 0.24, 0]); box(g, "#ffe070", [0.45, 0.2, 0.45], [0, 0.95, 0]); });
add("cake", (g) => { cyl(g, "#f4f2ee", 1.5, 1.5, 0.15, [0, 0.07, 0]); cyl(g, "#f7b8cc", 1.15, 1.15, 1, [0, 0.65, 0]); cyl(g, "#fff4f8", 0.8, 0.8, 0.7, [0, 1.5, 0]); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.26) * 0.45, z = Math.sin(i * 1.26) * 0.45; cyl(g, "#2f9fe8", 0.05, 0.05, 0.5, [x, 2.1, z]); ball(g, "#ffb020", 0.1, [x, 2.45, z]); } });
add("phone", (g) => { box(g, "#17171c", [0.8, 1.4, 0.15], [0, 0.7, 0]); box(g, "#7fd0ff", [0.66, 1.2, 0.02], [0, 0.72, 0.09]); });
add("boxes", (g) => { for (const [x, y, s] of [[-1.2, 0.9, 1.8], [1, 0.8, 1.6], [-0.3, 2.45, 1.3]]) { box(g, "#c79358", [s, s, s], [x, y, 0]); box(g, "#a8743c", [s * 0.18, s + 0.02, s + 0.02], [x, y, 0]); } });
add("trampoline", (g, p) => { cyl(g, p.color ?? "#2a7fe0", 4.2, 4.2, 0.5, [0, 2.2, 0]); cyl(g, "#111116", 3.4, 3.4, 0.52, [0, 2.22, 0]); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; cyl(g, "#8a9098", 0.15, 0.15, 2.2, [Math.cos(a) * 3.7, 1.1, Math.sin(a) * 3.7]); } });
add("slide", (g) => { const c = "#f5b81c"; box(g, "#2f7fd0", [3, 0.4, 3], [0, 6, -3]); for (const x of [-1.3, 1.3]) for (const z of [-4.3, -1.7]) box(g, "#2f7fd0", [0.3, 8, 0.3], [x, 4, z]); box(g, c, [2.4, 0.25, 8.6], [0, 3.2, 1.8], [0.68, 0, 0]); for (const x of [-1.25, 1.25]) box(g, c, [0.2, 0.8, 8.6], [x, 3.6, 1.8], [0.68, 0, 0]); for (let k = 0; k < 6; k++) box(g, "#d83a3a", [2.4, 0.18, 0.4], [0, 0.8 + k, -5.1]); });
add("hoop", (g) => { cyl(g, "#2a2a30", 0.3, 0.3, 10, [0, 5, -1]); box(g, "#f4f2ee", [5, 3.2, 0.2], [0, 10.4, -0.5]); box(g, "#d83a3a", [2, 1.5, 0.05], [0, 10, -0.37]); const t = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.1, 8, 24), mat("#f26a1c")); t.rotation.x = Math.PI / 2; t.position.set(0, 9.3, 0.5); g.add(t); });
add("ball", (g, p) => ball(g, p.color ?? "#f26a1c", (p.w ?? 1.4) / 2, [0, (p.w ?? 1.4) / 2, 0]));
add("podium", (g, p) => { box(g, p.color ?? "#8a5a36", [3.6, 3.4, 1.8], [0, 1.7, 0]); box(g, "#a8743c", [4, 0.3, 2.2], [0, 3.5, 0]); });
add("stage", (g, p) => { const w = p.w ?? 24; box(g, "#a8632f", [w, 1.4, 8], [0, 0.7, 0]); for (let x = -w / 2 + 1; x < w / 2; x += 2) box(g, "#b01c2c", [1.7, 12, 0.6], [x, 7.4, -3.8]); });
add("bleachers", (g, p) => { const w = p.w ?? 30, r = rng(p.seed ?? 3), cols = ["#d83a3a", "#2f7fd0", "#f2c230", "#4fae3c", "#8a4ac0"]; for (let k = 0; k < 4; k++) { box(g, "#c99a5a", [w, 0.5, 2.2], [0, 1.4 + k * 1.5, -k * 2.2]); for (let x = -w / 2 + 1; x < w / 2; x += 2.3) if (r() < 0.75) { const c = cols[Math.floor(r() * cols.length)]; box(g, c, [1.4, 1.5, 0.8], [x, 2.4 + k * 1.5, -k * 2.2]); box(g, "#f0c8a0", [0.85, 0.85, 0.85], [x, 3.6 + k * 1.5, -k * 2.2]); box(g, "#3a2418", [0.95, 0.35, 0.95], [x, 4.15 + k * 1.5, -k * 2.2]); } } });
add("busSeat", (g, p) => { const c = p.color ?? "#2a7a80"; box(g, c, [3.6, 0.6, 2], [0, 1.6, 0]); box(g, c, [3.6, 3.4, 0.6], [0, 3.2, -1]); box(g, "#3a3a42", [0.3, 1.4, 1.4], [0, 0.7, 0]); });
