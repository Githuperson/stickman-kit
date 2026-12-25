// Small things worn on the head or torso. Head space: origin at the chin, radius 0.6, height 1.2.
import * as THREE from "three";
import { box, cyl, ball, sign } from "../props";

export type Accessory = { kind: string; color?: string; text?: string };
export const addAccessory = (a: Accessory, head: THREE.Object3D, torso: THREE.Object3D) => {
  switch (a.kind) {
    case "crown": { const c = a.color ?? "#f5c020"; cyl(head, c, 0.5, 0.45, 0.3, [0, 1.52, 0]); for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; cyl(head, c, 0, 0.13, 0.35, [Math.cos(t) * 0.42, 1.82, Math.sin(t) * 0.42], [0, 0, 0], 4); } break; }
    case "partyHat": cyl(head, a.color ?? "#e83a8a", 0, 0.42, 0.95, [0.1, 1.85, 0], [0, 0, -0.14]); ball(head, "#ffe040", 0.12, [0.17, 2.34, 0]); break;
    case "cap": cyl(head, a.color ?? "#1f3f8a", 0.55, 0.68, 0.42, [0, 1.3, 0]); box(head, a.color ?? "#1f3f8a", [0.95, 0.09, 0.55], [0, 1.12, 0.72]); box(head, "#e8c040", [0.24, 0.18, 0.05], [0, 1.3, 0.66]); break;
    case "glasses": for (const x of [-0.22, 0.22]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 6, 20), new THREE.MeshStandardMaterial({ color: a.color ?? "#17171c" })); t.position.set(x, 0.66, 0.66); head.add(t); } box(head, a.color ?? "#17171c", [0.14, 0.04, 0.04], [0, 0.68, 0.66]); break;
    case "moustache": for (const s of [-1, 1]) box(head, a.color ?? "#2a1a10", [0.28, 0.1, 0.08], [s * 0.14, 0.3, 0.62], [0, 0, -s * 0.22]); break;
    case "nametag": sign(torso, `HELLO\n${a.text ?? ""}`, 0.85, 0.58, [0.45, 0.3, 0.515], "#ffffff", a.color ?? "#d8303a"); break;
    case "backpack": box(torso, a.color ?? "#d8303a", [1.5, 1.6, 0.7], [0, 0, -0.85]); break;
  }
};
