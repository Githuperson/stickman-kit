// Story-short locations. Each is a floor or ground plus props around an open stage at the origin: the action stands near
// (0, 0), the camera looks toward -Z from +Z, so nothing tall stands on the camera side.
// setParams: any colour below, "sign" (building/board text), and "items": extra props [{ kind, pos: [x, z] | [x, y, z], yaw, scale, color, text, w, h }].
import * as THREE from "three";
import { rng } from "../core/rng";
import { props, mat, box, type PropParams } from "../props";

export type Item = PropParams & { kind: string; pos: number[]; yaw?: number; scale?: number };
export const place = (scene: THREE.Object3D, it: Item) => {
  const o = props.get(it.kind)(it);
  const [x, y, z] = it.pos.length === 2 ? [it.pos[0], 0, it.pos[1]] : it.pos;
  o.position.set(x, y, z);
  o.rotation.y = THREE.MathUtils.degToRad(it.yaw ?? 0);
  o.scale.setScalar(it.scale ?? 1);
  scene.add(o);
  return o;
};

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx: number, ry: number) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
};
const floor = (scene: THREE.Scene, map: THREE.Texture, size = 600, y = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map, roughness: 0.92 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m);
};
const speckle = (base: string, dots: string[], seed: number, repeat: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const r = rng(seed);
  for (let i = 0; i < 900; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.5; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
}, repeat, repeat);
const planks = (a: string, b: string, repeat: number) => canvasTex(256, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 32, 256, 32); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, i * 32, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 32); }
}, repeat, repeat);
const tiles = (a: string, b: string, repeat: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
}, repeat, repeat);

/** back wall at z = back, side walls at x = +-width / 2, open toward the camera */
const room = (scene: THREE.Scene, wall: string, trim: string, width: number, back: number, height = 18) => {
  box(scene, wall, [width, height, 1], [0, height / 2, back - 0.5]);
  for (const s of [-1, 1]) box(scene, wall, [1, height, 50], [s * (width / 2 + 0.5), height / 2, back + 25]);
  box(scene, trim, [width, 0.7, 0.3], [0, 0.35, back + 0.1]);
  box(scene, trim, [width, 0.3, 0.25], [0, 3.4, back + 0.1]);
};

export type StorySetParams = Record<string, any>;
type Builder = (scene: THREE.Scene, p: StorySetParams, seed: number) => void;
const items = (scene: THREE.Scene, list: Item[]) => list.forEach((i) => place(scene, i));

const grass = (scene: THREE.Scene, c?: string) => floor(scene, speckle(c ?? "#63b53c", ["#4f9a2e", "#7cc84a", "#58a834"], 11, 40), 600, -0.02);
const flat = (scene: THREE.Scene, color: string, w: number, d: number, x: number, z: number, y: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, 0.95)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m);
};
const street = (scene: THREE.Scene, z: number) => {
  flat(scene, "#c9c6c0", 300, 4, 0, z + 8, 0.02); flat(scene, "#45454e", 300, 12, 0, z, 0.01); flat(scene, "#c9c6c0", 300, 4, 0, z - 8, 0.02);
  for (let x = -100; x < 100; x += 7) flat(scene, "#f2c230", 3.4, 0.4, x, z, 0.04);
};
const HOUSE_COLS = [["#e8b06a", "#7a3b4a"], ["#b8a0d0", "#4a3a6a"], ["#8fc4b0", "#2f5a4a"], ["#f0e0b8", "#a8482f"], ["#e89a8a", "#5a3a5a"], ["#a8c4e0", "#3a4a6a"]];
const houseRow = (scene: THREE.Scene, z: number, seed: number) => {
  const r = rng(seed);
  for (let i = -4; i <= 4; i++) {
    const [color, color2] = HOUSE_COLS[Math.floor(r() * HOUSE_COLS.length)];
    place(scene, { kind: "house", pos: [i * 19 + (r() - 0.5) * 3, z - r() * 3], w: 13 + r() * 3, h: 8 + Math.floor(r() * 2) * 3.5, color, color2 });
    if (r() < 0.8) place(scene, { kind: "tree", pos: [i * 19 + 9.5, z + 4], h: 8 + r() * 4 });
  }
};

export const STORY_SETS: Record<string, Builder> = {
  /** a sidewalk in front of a road and a row of houses (the camera stands on the near lawn) */
  suburb: (s, p, seed) => {
    grass(s, p.grass); flat(s, "#c9c6c0", 300, 9, 0, 0, 0.01); street(s, -14);
    place(s, { kind: "fence", pos: [-24, -23], w: 22 }); place(s, { kind: "fence", pos: [22, -23], w: 22 });
    houseRow(s, -34, seed); items(s, [{ kind: "lamp", pos: [-13, -6] }, { kind: "mailbox", pos: [11, -5] }, { kind: "bush", pos: [-16, -22] }, { kind: "bush", pos: [15, -22] }]);
  },
  /** standing on the road itself, looking down it: for chases, hordes and vehicles */
  road: (s, p, seed) => {
    grass(s, p.grass); flat(s, "#45454e", 18, 600, 0, 0, 0.01);
    for (const x of [-12, 12]) flat(s, "#c9c6c0", 6, 600, x, 0, 0.02);
    for (let z = -200; z < 30; z += 7) flat(s, "#f2c230", 0.4, 3.4, 0, z, 0.04);
    const r = rng(seed);
    for (let z = -12; z > -190; z -= 20) for (const sx of [-1, 1]) {
      const [color, color2] = HOUSE_COLS[Math.floor(r() * HOUSE_COLS.length)];
      place(s, { kind: "house", pos: [sx * 27, z], yaw: -sx * 90, color, color2 });
      place(s, { kind: "tree", pos: [sx * 17, z + 9], h: 8 + r() * 4 });
    }
  },
  backyard: (s, p, seed) => {
    grass(s, p.grass);
    for (let x = -30; x <= 30; x += 20) place(s, { kind: "fence", pos: [x, -18], w: 19, color: p.fence ?? "#b07a44", scale: 1 });
    houseRow(s, -34, seed); items(s, [{ kind: "tree", pos: [-15, -12], h: 11 }, { kind: "bush", pos: [13, -15] }]);
  },
  school: (s, p) => {
    grass(s, p.grass); flat(s, "#cfccc4", 26, 30, 0, -10, 0.01); street(s, 34);
    place(s, { kind: "building", pos: [0, -34], w: 62, h: 19, color: p.wall ?? "#b4553f", text: p.sign ?? "HIGH SCHOOL" });
    items(s, [{ kind: "tree", pos: [-19, -16], h: 11 }, { kind: "tree", pos: [19, -16], h: 11 }, { kind: "bush", pos: [-10, -27] }, { kind: "bush", pos: [10, -27] }, { kind: "lamp", pos: [-13, -4] }]);
  },
  playground: (s, p, seed) => {
    grass(s, p.grass); flat(s, "#c8884a", 44, 30, 0, -4, 0.01);
    place(s, { kind: "building", pos: [0, -48], w: 60, h: 15, color: "#b4553f", text: p.sign });
    items(s, [{ kind: "slide", pos: [-8, -12], yaw: 35 }, { kind: "tree", pos: [15, -14], h: 11 }, { kind: "tree", pos: [-22, -18], h: 9 }, { kind: "fence", pos: [0, -24], w: 50 }]);
  },
  hallway: (s, p) => {
    floor(s, tiles(p.floor ?? "#d8d6d0", p.floor2 ?? "#c4c2bc", 90));
    for (const sx of [-1, 1]) {
      box(s, p.wall ?? "#f2ecd8", [1, 16, 120], [sx * 12, 8, -40]);
      for (let z = 6; z > -80; z -= 16) { place(s, { kind: "locker", pos: [sx * 10.9, z - 5], yaw: -sx * 90, w: 10, color: p.lockers ?? "#3f8fd8" }); place(s, { kind: "door", pos: [sx * 11.4, z - 13], yaw: -sx * 90 }); }
      box(s, p.stripe ?? "#3ad07a", [0.2, 0.6, 120], [sx * 11.4, 9.4, -40]);
    }
    box(s, p.wall ?? "#f2ecd8", [26, 16, 1], [0, 8, -90]); place(s, { kind: "door", pos: [0, -89.3], color: "#2f8a5a", scale: 1.3 });
    for (let z = -6; z > -80; z -= 18) place(s, { kind: "bunting", pos: [0, 0, z], w: 22, h: 11.5 });
    for (let z = 0; z > -80; z -= 14) { const l = box(s, "#ffffff", [5, 0.2, 2], [0, 15.8, z]); (l.material as THREE.MeshStandardMaterial).emissive.set("#ffffff"); l.castShadow = false; }
  },
  classroom: (s, p) => {
    floor(s, planks("#c89258", "#b9844c", 40)); room(s, p.wall ?? "#f6e6b4", "#a8743c", 46, -18);
    place(s, { kind: "board", pos: [-4, -17.6], w: 18, h: 6, text: p.sign ?? "" });
    items(s, [{ kind: "window", pos: [14, -17.8], w: 8 }, { kind: "shelf", pos: [-18.5, -16.8] }, { kind: "poster", pos: [20, -17.8], text: "READ\nMORE", color: "#e86a3a" }]);
    for (const x of [-12, 12]) for (const z of [-8, -1]) { place(s, { kind: "desk", pos: [x, z] }); place(s, { kind: "chair", pos: [x, z - 2.2] }); }
  },
  office: (s, p) => {
    floor(s, planks("#a8673a", "#98592f", 40)); room(s, p.wall ?? "#bfe0c8", "#7c4a26", 40, -14);
    items(s, [{ kind: "shelf", pos: [-12, -12.8] }, { kind: "shelf", pos: [12, -12.8], seed: 21 }, { kind: "window", pos: [0, -13.8], w: 9 }]);
  },
  gym: (s, p) => {
    floor(s, planks("#d8a860", "#cc9a52", 30)); room(s, p.wall ?? "#e8d8c0", "#2f5fb0", 70, -34, 24);
    for (let x = -28; x <= 28; x += 14) place(s, { kind: "window", pos: [x, 8, -33.8], w: 7, h: 4 });
    flat(s, "#2f7fd8", 44, 20, 0, 0, 0.01);
    place(s, { kind: "banner", pos: [0, 4, -33.6], text: p.sign ?? "CONGRATS GRADS!", w: 26, h: 4.5 });
    place(s, { kind: "bleachers", pos: [-26, -24], w: 18 }); place(s, { kind: "bleachers", pos: [26, -24], w: 18, seed: 9 });
    place(s, { kind: "bunting", pos: [0, 0, -20], w: 66, h: 18 });
  },
  auditorium: (s, p) => {
    floor(s, planks("#b8733a", "#a8652e", 40)); room(s, p.wall ?? "#7a1a2a", "#e8c040", 60, -24, 24);
    place(s, { kind: "stage", pos: [0, -18], w: 46 });
    place(s, { kind: "banner", pos: [0, 4, -19], text: p.sign ?? "CONGRATS GRADS!\nWE'LL MISS YOU", w: 24, h: 6 });
    items(s, [{ kind: "balloons", pos: [-15, -12] }, { kind: "balloons", pos: [15, -12] }]);
  },
  bedroom: (s, p) => {
    floor(s, planks("#b07a48", "#a26e3e", 40)); room(s, p.wall ?? "#b9a8d8", "#f4f2ee", 34, -13);
    items(s, [{ kind: "bed", pos: [-11, -7] }, { kind: "wardrobe", pos: [11.5, -11.5] }, { kind: "door", pos: [4, -12.9] }, { kind: "poster", pos: [-3, -12.8], text: p.sign ?? "NOVA\nRUSH" }]);
  },
  livingRoom: (s, p) => {
    floor(s, planks("#c08a50", "#b27c42", 40)); room(s, p.wall ?? "#f4e2c4", "#f4f2ee", 40, -15);
    items(s, [{ kind: "sofa", pos: [-9, -11] }, { kind: "window", pos: [5, -14.8], w: 9 }, { kind: "door", pos: [15, -14.9] }, { kind: "shelf", pos: [-17, -14], scale: 0.8 }]);
    flat(s, "#b83a4a", 18, 10, 0, -2, 0.02);
  },
  partyRoom: (s, p) => {
    floor(s, planks("#c08a50", "#b27c42", 40)); room(s, p.wall ?? "#8a3a9a", "#f4f2ee", 40, -12);
    items(s, [{ kind: "balloonArch", pos: [0, -9], w: 16, h: 9 }, { kind: "banner", pos: [0, 2.6, -11.8], text: p.sign ?? "PARTY", w: 14, h: 3 }, { kind: "window", pos: [-14, -11.8], color: "#ffd060" }, { kind: "window", pos: [14, -11.8], color: "#ffd060" }]);
  },
  /** inside a bus or coach, aisle running to -Z */
  busInside: (s) => {
    floor(s, speckle("#4a4a52", ["#3a3a40", "#5a5a62"], 5, 30));
    for (const sx of [-1, 1]) {
      box(s, "#d8d4cc", [0.6, 5, 70], [sx * 8, 2.5, -20]); box(s, "#d8d4cc", [0.6, 2, 70], [sx * 8, 10.5, -20]);
      for (let z = 12; z > -55; z -= 6) box(s, "#d8d4cc", [0.6, 6, 0.8], [sx * 8, 7, z]);
      for (let z = -2; z > -45; z -= 6) place(s, { kind: "busSeat", pos: [sx * 5.2, z] });
    }
    box(s, "#c8c4bc", [16.6, 0.5, 70], [0, 11.8, -20]).castShadow = false;
    box(s, "#c8c4bc", [16, 3, 0.6], [0, 1.5, -48]);
  },
  track: (s, p) => {
    grass(s, p.grass); flat(s, "#2f5fc8", 300, 16, 0, 0, 0.01);
    for (let k = -2; k <= 2; k++) flat(s, "#f4f2ee", 300, 0.25, 0, k * 3.4, 0.03);
    place(s, { kind: "building", pos: [0, -44], w: 70, h: 14, color: "#b4553f", text: p.sign });
    items(s, [{ kind: "chainFence", pos: [0, -16], w: 70, h: 5 }, { kind: "tree", pos: [-20, -22], h: 9 }, { kind: "tree", pos: [22, -22], h: 9 }]);
  },
  court: (s, p, seed) => {
    grass(s, p.grass); flat(s, "#2f7fd8", 40, 30, 0, -4, 0.01);
    for (const [w, d, x, z] of [[40, 0.35, 0, 11], [40, 0.35, 0, -19], [0.35, 30, -20, -4], [0.35, 30, 20, -4], [40, 0.35, 0, -4]]) flat(s, "#f4f2ee", w, d, x, z, 0.03);
    items(s, [{ kind: "hoop", pos: [0, -18] }, { kind: "chainFence", pos: [0, -24], w: 48 }]);
    houseRow(s, -40, seed);
  },
  plaza: (s, p, seed) => {
    floor(s, tiles("#d8d4ca", "#ccc8be", 60)); place(s, { kind: "bank", pos: [0, -30], text: p.sign });
    items(s, [{ kind: "tree", pos: [-22, -18], h: 10 }, { kind: "tree", pos: [22, -18], h: 10 }, { kind: "lamp", pos: [-13, -9] }, { kind: "lamp", pos: [13, -9] }]);
    for (const sx of [-1, 1]) place(s, { kind: "building", pos: [sx * 44, -28], yaw: -sx * 40, w: 24, h: 14, color: sx < 0 ? "#8fc4b0" : "#e8b06a" });
  },
  /** plain colour sweep for inserts, dreams and reveals */
  studio: (s, p) => { floor(s, speckle(p.floor ?? "#f2b070", [p.floor ?? "#f2b070"], 1, 1)); },
};
