// "The Wishing Well" (original fiction) - 757 frames @30fps, timed to voice.mp3 (25.23 s, ElevenLabs word timestamps).
// Phrase times (s): 0.00-4.24 "In one village, everyone whispered their wishes into the old well." | 4.36-6.96 "And every morning, the wishes came true." |
// 7.28-8.48 "New shoes." | 8.52-9.92 "A fixed roof." | 10.0-12.32 "A cow that wasn't there yesterday." | 12.4-14.4 "The mayor called it magic." |
// 14.48-17.25 "But one night, he lowered a lantern down the well," | 17.3-20.8 "and found a very tired old man, holding a notebook." |
// 20.88-25.28 "He had been granting every single wish himself, for thirty years."
// 2D bean-head cards driven by 3D mocap (Puppet) inside a 3D world built from CC0 kit models + primitives.
import { camFromKeys, M as Mo, idle, blinkAt, q, ramp, clamp, lerp } from './motion.js';

export const FPS = 30, TOTAL = 757, DECK = 6;
const Y = DECK;
export const SHOTS = [
  { id: 'wish', a: 0, b: 127, light: 'dusk' },
  { id: 'morning', a: 128, b: 217, light: 'morning' },
  { id: 'shoes', a: 218, b: 254, light: 'morning' },
  { id: 'roof', a: 255, b: 298, light: 'morning' },
  { id: 'cow', a: 299, b: 371, light: 'morning' },
  { id: 'mayor', a: 372, b: 433, light: 'morning' },
  { id: 'night', a: 434, b: 483, light: 'night' },
  { id: 'well', a: 484, b: 518, light: 'night' },
  { id: 'found', a: 519, b: 625, light: 'night' },
  { id: 'twist', a: 626, b: 700, light: 'night' },
  { id: 'finale', a: 701, b: 756, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const smooth = Mo.smooth, back = Mo.back;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------- lights ----------
export const LIGHTS = {
  dusk: { az: 200, el: 15, sky: '#a89ac8', ground: '#7a5c48', hemi: 1.05, sun: '#ffb46c', sunI: 2.8, fog: '#f0b88c', fogNear: 45, fogFar: 520,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.26, shadowExt: 20 },
  morning: { az: 140, el: 42, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 700,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 22 },
  night: { az: 215, el: 38, sky: '#5a6cb4', ground: '#30345a', hemi: 0.95, sun: '#a9bcff', sunI: 1.35, fog: '#1f2854', fogNear: 22, fogFar: 380,
    skyTop: '#0b1030', skyHor: '#2c3c80', sunDisc: '#eef2ff', sunSize: 0.004, sat: 0.98, gain: '#d4dcff', waterDeep: '#1a2a5a', waterShal: '#3a5a9a', glint: '#c8d8ff', vig: 0.32, shadowExt: 20 },
  dawn: { az: 20, el: 9, sky: '#b6a4d4', ground: '#7a5c50', hemi: 1.0, sun: '#ffb878', sunI: 2.7, fog: '#f4c6a0', fogNear: 60, fogFar: 640,
    skyTop: '#5b6fb4', skyHor: '#ffc28a', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.12, gain: '#fff0e0', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.24, shadowExt: 26 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
const CAMS = {
  wish: [K(0, [-15, 9.4, 19], [0, 7.2, 0], 44), K(127, [-4.8, 7.7, 8.6], [0, 7.3, 0], 34)],
  morning: [K(128, [15, 7.6, 14], [0, 8.4, -1], 46), K(217, [9, 11, 19], [-1, 7.6, -1], 46)],
  shoes: [K(218, [-3.6, 6.8, 5.4], [-1.5, 7.0, 1.4], 38), K(254, [-3.1, 6.9, 4.7], [-1.5, 7.1, 1.4], 36)],
  roof: [K(255, [-4.5, 7.6, 4.5], [-9.5, 8.2, -3.5], 48), K(298, [-5.5, 8.4, 3.5], [-13.5, 9.4, -7.5], 50)],
  cow: [K(299, [-2.5, 7.6, 10.5], [2.6, 7.4, 1.6], 46), K(371, [-0.5, 7.7, 9.5], [3.0, 7.5, 1.4], 42)],
  mayor: [K(372, [3.7, 7.5, 7.6], [1.2, 7.3, 2.2], 32), K(433, [3.0, 7.55, 6.4], [1.2, 7.3, 2.2], 29)],
  night: [K(434, [8.2, 6.8, 7.0], [4.4, 7.2, 2.6], 40), K(483, [5.0, 7.1, 7.4], [2.1, 7.4, 2.4], 38)],
  well: [K(484, [0.25, 12.4, 1.8], [0, 6.4, 0], 36), K(518, [0.15, 10.2, 1.2], [0, 6.2, 0], 34)],
  found: [K(519, [-1.0, 7.0, 6.6], [0, 7.4, 0.3], 38), K(625, [-0.5, 7.3, 5.2], [0, 7.7, 0.3], 31)],
  twist: [K(626, [0.4, 7.35, 5.4], [0, 7.6, 0.0], 28), K(700, [0.2, 7.4, 4.0], [0, 7.7, 0.0], 24, { roll: 2 })],
  finale: [K(701, [1.5, 7.6, 7.5], [0, 7.5, 0], 34), K(756, [-6, 15, 34], [0, 7.5, -2], 46, { ease: 'smooth' })],
};
export const camAt = (f) => camFromKeys(CAMS[shotAt(f).id], f, { creep: 0.0008 });
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const FOC = { wish: [0, 7.3, 0], morning: [0, 7.4, 0], shoes: [-1.5, 7.0, 1.4], roof: [-12, 8, -6], cow: [3.0, 7.3, 1.5], mayor: [1.2, 7.3, 2.2], night: [3, 7.2, 2.5], well: [0, 6.2, 0], found: [0, 7.5, 0.2], twist: [0, 7.6, 0], finale: [0, 7.4, 0] };
  const CIN = { wish: 5, morning: 4, shoes: 10, roof: 5, cow: 6, mayor: 10, night: 6, well: 5, found: 7, twist: 12, finale: 2 };
  return { focus: dist(C.pos, FOC[S.id]), cinf: CIN[S.id] };
};

// ---------- world ----------
const CAMPOS = { x: 0 };
export const buildWorld = async (E) => {
  const { THREE, scene, env, M, toon, add, tbox } = E, W = {}, rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const KK = (n) => env.load(n, `./lib/env/kk/${n}.gltf.glb`);
  await Promise.all(['house', 'market', 'watchtower', 'castle', 'mill', 'barracks', 'lumbermill', 'farm_plot', 'detail_treeA', 'detail_treeB', 'detail_treeC', 'detail_rocks', 'detail_hill'].map(KK));
  for (const k of ['hill', 'hillFar', 'mount', 'snow']) { M[k].emissive = M[k].color.clone(); M[k].emissiveIntensity = 0.5; }
  // ground with a hole for the well shaft
  const gm = M.grass.clone(); gm.map = M.grass.map.clone(); gm.map.repeat.set(220, 220); gm.map.needsUpdate = true;
  const ground = add(new THREE.RingGeometry(1.25, 700, 48, 1), gm, 0, Y, 0, scene, { cast: false }); ground.rotation.x = -Math.PI / 2; W.ground = ground;
  const dm = M.dirt.clone(); dm.map = M.dirt.map.clone(); dm.map.repeat.set(5, 5); dm.map.needsUpdate = true;
  const plaza = add(new THREE.RingGeometry(1.25, 10, 48, 1), dm, 0, Y + 0.03, 0, scene, { cast: false }); plaza.rotation.x = -Math.PI / 2;
  // the well: stone ring, open shaft, wooden frame + crank
  const wg = new THREE.Group(); wg.position.set(0, Y, 0); scene.add(wg); W.well = wg;
  add(new THREE.CylinderGeometry(1.5, 1.6, 0.85, 28, 1, true), M.stone, 0, 0.42, 0, wg).material.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(1.22, 1.22, 0.85, 28, 1, true), M.stoneMoss, 0, 0.42, 0, wg).material.side = THREE.BackSide;
  const rim = add(new THREE.TorusGeometry(1.36, 0.17, 8, 36), M.stone, 0, 0.85, 0, wg); rim.rotation.x = Math.PI / 2;
  const shaft = add(new THREE.CylinderGeometry(1.2, 1.2, 9, 24, 1, true), M.stoneMoss, 0, -4.5, 0, wg, { cast: false }); shaft.material = M.stoneMoss.clone(); shaft.material.side = THREE.BackSide;
  add(new THREE.CircleGeometry(1.2, 24), toon({ color: '#1d3350' }), 0, -9, 0, wg, { cast: false }).rotation.x = -Math.PI / 2;
  const roofG = new THREE.Group(); wg.add(roofG); W.roofG = roofG;
  for (const s of [-1, 1]) add(tbox(0.2, 2.5, 0.2, 1.5), M.beam, s * 1.55, 1.25, 0, roofG);
  add(tbox(3.5, 0.2, 0.22, 1.5), M.beam, 0, 2.45, 0, roofG);
  for (const s of [-1, 1]) { const r = add(tbox(2.0, 0.14, 2.5, 2), M.roof, s * 0.8, 2.75, 0, roofG); r.rotation.z = -s * 0.5; }
  const crank = add(new THREE.CylinderGeometry(0.1, 0.1, 3.1, 8), M.wood, 0, 2.0, 0, roofG); crank.rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), M.iron, 1.75, 2.0, 0, roofG).rotation.x = Math.PI / 2;
  // rope + lantern (lowered in the 'well' shot)
  const lan = new THREE.Group(); scene.add(lan); lan.visible = false; W.lantern = lan;
  add(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), toon({ color: '#b9a37a' }), 0, 0.5, 0, lan, { cast: false }).name = 'rope';
  const body = add(new THREE.BoxGeometry(0.34, 0.46, 0.34), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), 0, 0, 0, lan, { cast: false }); body.userData.ndSkip = false;
  add(new THREE.BoxGeometry(0.42, 0.07, 0.42), toon({ color: '#4a3a2c' }), 0, 0.27, 0, lan, { cast: false }); add(new THREE.BoxGeometry(0.42, 0.07, 0.42), toon({ color: '#4a3a2c' }), 0, -0.27, 0, lan, { cast: false });
  W.ropeMesh = lan.children[0];
  W.lampLight = new THREE.PointLight('#ffb54a', 0, 16, 1.6); scene.add(W.lampLight);
  W.handLight = new THREE.PointLight('#ffb54a', 0, 9, 1.8); scene.add(W.handLight);
  // buildings around the plaza (KayKit CC0)
  const S = 4.6, ring = [['house', -16, -6, 1.1], ['market', -11.5, 6.5, 0.7], ['house', -3, -14, 0.1], ['mill', 7.5, -13.5, -0.3], ['barracks', 15, -3.5, -1.5], ['lumbermill', 15.5, 9.5, -2.2], ['house', 13, 21, -2.6], ['house', -15, 15, 0.9], ['watchtower', -22, -1, 1.3]];
  for (const [n, x, z, ry] of ring) env.place(n, { x, y: Y, z, ry, s: n === 'watchtower' ? 4 : S });
  W.popHouse = env.place('house', { x: -15, y: Y, z: -9.5, ry: 0.95, s: S }); W.popHouse.userData.s = S;   // appears with "a fixed roof"
  env.place('farm_plot', { x: 20, y: Y, z: 14, ry: 0.4, s: 4.8 }); // meadow patch for the cow
  const hill = add(new THREE.SphereGeometry(40, 28, 14), M.hill, 0, Y - 25, -120, scene, { cast: false }); hill.scale.set(1.6, 0.8, 1);
  env.place('castle', { x: 0, y: Y + 6, z: -122, s: 16 });
  for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, r = 26 + rnd() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -80 && Math.abs(x) < 30) continue;
    const t = ['detail_treeA', 'detail_treeB', 'detail_treeC'][i % 3]; env.place(t, { x, y: Y, z, ry: rnd() * 6, s: 5.5 + rnd() * 3 }); }
  for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, r = 18 + rnd() * 50; env.place('detail_rocks', { x: Math.cos(a) * r, y: Y, z: Math.sin(a) * r, ry: rnd() * 6, s: 3 + rnd() * 2 }); }
  // far hills + mountains
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 230 + (i % 3) * 40; const h = add(new THREE.SphereGeometry(55 + (i % 4) * 12, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, Y - 22, Math.sin(a) * d, scene, { cast: false }); h.scale.y = 0.55; }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2, d = 520; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, Y - 4, Math.sin(a) * d); scene.add(g); const hh = 130 + (i % 3) * 40;
    add(new THREE.ConeGeometry(120, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(36, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); }
  // animals: Quaternius Ultimate Animated Animals (CC0 skinned rigs, toon-shaded + inked). The cow appears with "a cow that wasn't there yesterday"
  const R = window.rigs;
  for (const k of ['Cow', 'ShibaInu', 'Horse', 'Donkey']) await R.load(k, `./lib/animals/${k}.glb`);
  W.cowR = R.make('Cow'); W.dogR = R.make('ShibaInu'); W.horseR = R.make('Horse'); W.donkeyR = R.make('Donkey');
  W.popHouse.visible = false;
  return W;
};
const handPos = (f) => { const m = mayorAt(f); return [m.x + (m.mirror ? -0.42 : 0.42), Y + 1.45, m.z + 0.05]; };
export const updateWorld = (f, W) => {
  const hp = Mo.back(clamp((f - 259) / 16)), cp = Mo.back(clamp((f - 322) / 18), 2.2);
  W.popHouse.visible = f >= 259; W.popHouse.scale.setScalar(Math.max(0.001, hp * W.popHouse.userData.s));
  const t = f / 30, R = window.rigs, AS = 1.5;
  R.pose(W.cowR, { x: 4.9, y: Y, z: -0.6, yaw: 0.33, s: 0.46 * Math.max(0.001, cp), visible: f >= 322, blend: [['Idle', t, 1 - clamp((f - 340) / 10)], ['Eating', t - 11, clamp((f - 340) / 10)]] });
  // dog trots across the plaza in the morning, then sits near the well for the rest of the story
  { const u = clamp((f - 128) / 150), dx = -11 + 17 * u, walking = f >= 128 && f < 278; R.pose(W.dogR, { x: dx, y: Y, z: 5.2 - 0.6 * Math.sin(u * 3), yaw: Math.PI / 2 - 0.15, s: 0.27, blend: walking ? [['Walk', t, 1]] : [['Idle', t, 1]] }); }
  R.pose(W.horseR, { x: -13, y: Y, z: 3.5, yaw: 0.9, s: 0.54, blend: [['Idle_Headlow', t, 0.6], ['Eating', t, 0.4]] });
  R.pose(W.donkeyR, { x: 16, y: Y, z: 9, yaw: -2.2, s: 0.48, blend: [['Idle', t, 1]] });
  // lantern: lowered on a rope from f484, rests at the bottom afterwards
  const low = clamp((f - 484) / 40), ly = Y + 2.1 - Mo.easeOut(low) * 4.6;
  W.lantern.visible = f >= 484 && f <= 645; W.lantern.position.set(0.15, ly, 0.1);
  W.ropeMesh.scale.y = Math.max(0.01, (Y + 2.4) - ly); W.ropeMesh.position.y = ((Y + 2.4) - ly) / 2;
  { const rs = f < 484 ? 1 : f < 714 ? 0 : Math.min(1, (f - 714) / 8); const e = rs <= 0 ? 0 : 1 + 2.2 * Math.pow(rs - 1, 3) + 1.2 * Math.pow(rs - 1, 2); W.roofG.visible = rs > 0; W.roofG.scale.setScalar(Math.max(0.001, e)); } W.ropeMesh.visible = f <= 524;
  W.lampLight.position.set(0.15, ly + 0.2, 0.1); W.lampLight.intensity = W.lantern.visible ? 55 : 0;
  // hand lantern light while the mayor walks (shot 'night')
  const nightWalk = f >= 434 && f < 484, hp3 = handPos(f);
  W.handLight.position.set(hp3[0], hp3[1] - 0.3, hp3[2] + 0.4); W.handLight.intensity = nightWalk ? 40 : 0;
};
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: 0, old: false, braceFall: 0, helmet: null });

// ---------- cast ----------
const P = () => window.Puppet;
const DUR = (n) => P().actions[n].getClip().duration;
const once = (n, f, f0) => Math.min(Math.max(0, (f - f0) / 30), DUR(n) - 0.02);
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const tintFor = (S) => ({ dusk: '#ffe0c4', morning: '#ffffff', night: '#b8c4f0', dawn: '#ffe6cf' }[S.light]);
// one performer: clip blend + screen direction (mirror = walking/facing screen-left)
const perf = (T, f, who, seed, blend, { view = 70, mirror = false, expr = 'neutral', pos, tintC, hold, look = 0, extra = {}, opt = {} }) => {
  const o = { ...P().opts(blend, { view, mirror }), expr, seed, blink: blinkAt(f, seed), facing: mirror ? -1 : 1, look, ...(hold ? { hold } : {}), ...opt };
  return R(T, who, o, pos, { tint: tintC, ...extra });
};
const walkX = (f, f0, x0, x1, speed = 1.5) => { const d = Math.sign(x1 - x0), t = Math.max(0, f - f0) / 30 * speed, L = Math.abs(x1 - x0); return { x: x0 + d * Math.min(t, L), walking: t < L, arrive: f0 + L / speed * 30 }; };
const mixWalkInteract = (f, w, f1) => { const b = ramp(f, w.arrive - 2, w.arrive + 4); return [['Walk_Loop', (f - f1) / 30, 1 - b], ['Interact', once('Interact', f, w.arrive), b]]; };
// mayor path (also used by the hand-lantern light)
const mayorAt = (f) => { const w = walkX(f, 434, 5.4, 2.3, 1.6); return { x: w.x, z: 2.7, mirror: true, w }; };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintFor(S);
  switch (S.id) {
    case 'wish': {
      const A = walkX(f, 0, -4.8, -2.0), B = walkX(f, 8, 5.4, 2.0);
      out.push(perf(T, f, 'civA', 11, mixWalkInteract(f, A, 0), { pos: [A.x, Y, 2.3], expr: 'smile', tintC: tint }));
      out.push(perf(T, f, 'civB', 12, mixWalkInteract(f, B, 8), { pos: [B.x, Y, 3.1], mirror: true, expr: 'smile', tintC: tint }));
      out.push(perf(T, f, 'civC', 13, [['Interact', f / 30 + 0.4, 1]], { pos: [0.1, Y, -1.9], view: 40, expr: 'neutral', tintC: tint, look: 0.2 }));
      break;
    }
    case 'morning': {
      out.push(perf(T, f, 'civA', 11, [['Idle_Talking_Loop', f / 30, 1]], { pos: [-3.4, Y, 3.2], view: 40, expr: f > 170 ? 'laugh' : 'smile', tintC: tint }));
      out.push(perf(T, f, 'civB', 12, [['Dance_Loop', f / 30, 1]], { pos: [3.3, Y, 2.8], mirror: true, view: 40, expr: 'grin', tintC: tint }));
      out.push(perf(T, f, 'civC', 13, [['Idle_Talking_Loop', f / 30 + 0.7, 1]], { pos: [0.6, Y, -3.2], view: 30, expr: 'grin', tintC: tint }));
      break;
    }
    case 'shoes':
      out.push(perf(T, f, 'civA', 11, [['Dance_Loop', f / 30, 1]], { pos: [-1.6, Y, 1.4], view: 55, expr: 'grin', tintC: tint, opt: { bob: 0 } }));
      break;
    case 'roof':
      out.push(perf(T, f, 'civB', 12, [['Idle_Talking_Loop', f / 30, 1]], { pos: [-8.2, Y, -2.2], view: 70, expr: f > 262 ? 'shock' : 'smile', tintC: tint }));
      out.push(perf(T, f, 'workA', 41, [['Idle_Loop', f / 30, 1]], { pos: [-5.8, Y, -0.6], mirror: true, view: 60, expr: f > 266 ? 'shock' : 'neutral', tintC: tint }));
      break;
    case 'cow':
      out.push(perf(T, f, 'civC', 13, [['Idle_Talking_Loop', f / 30, 1]], { pos: [1.0, Y, 3.6], view: 55, expr: f > 326 ? 'shock' : 'neutral', tintC: tint, look: 0.6 }));
      out.push(perf(T, f, 'civA', 11, [['Idle_Talking_Loop', f / 30 + 1, 1]], { pos: [-1.2, Y, 4.6], view: 50, expr: f > 330 ? 'shock' : 'smile', tintC: tint, look: 0.5 }));
      break;
    case 'mayor':
      out.push(perf(T, f, 'mayor', 51, [['Idle_Talking_Loop', f / 30, 1]], { pos: [1.2, Y, 2.2], view: 25, expr: 'grin', tintC: tint }));
      break;
    case 'night': {
      const m = mayorAt(f), b = ramp(f, m.w.arrive - 3, m.w.arrive + 5);
      out.push(perf(T, f, 'mayor', 51, [['Walk_Loop', (f - 434) / 30, 1 - b], ['Idle_Torch_Loop', f / 30, b]], { pos: [m.x, Y, m.z], mirror: true, expr: 'stern', tintC: tint, hold: { kind: 'lantern', side: 'R' } }));
      break;
    }
    case 'well': break;
    case 'found': case 'twist': {
      const rise = Mo.back(ramp(f, 530, 552), 1.3), ky = lerp(Y - 1.7, Y + 0.45, rise);
      out.push(perf(T, f, 'keeper', 61, [['Idle_Torch_Loop', f / 30, 1]], { pos: [0, ky, -0.2], view: 10, expr: f < 566 ? 'tired' : 'squint', tintC: '#ffe2b8', blob: false, hold: { kind: 'notebook', side: 'R' }, extra: { blob: false } }));
      out.push(perf(T, f, 'mayor', 51, [['Idle_Loop', f / 30, 1]], { pos: [S.id === 'found' ? lerp(-1.4, -2.0, ramp(f, 540, 560)) : -2.0, Y, 2.5], view: 30, expr: f > 538 ? 'shock' : 'stern', tintC: '#c8d0f4', look: 0.4 }));
      break;
    }
    case 'finale': {
      out.push(perf(T, f, 'keeper', 61, [['Idle_Torch_Loop', f / 30, 1]], { pos: [0, Y + 0.45, -0.2], view: 10, expr: 'squint', tintC: tint, hold: { kind: 'notebook', side: 'R' }, extra: { blob: false } }));
      out.push(perf(T, f, 'civA', 11, [['Dance_Loop', f / 30, 1]], { pos: [-4.2, Y, 3.4], view: 45, expr: 'laugh', tintC: tint }));
      out.push(perf(T, f, 'civB', 12, [['Dance_Loop', f / 30 + 0.3, 1]], { pos: [4.0, Y, 3.0], mirror: true, view: 45, expr: 'laugh', tintC: tint }));
      out.push(perf(T, f, 'civC', 13, [['Dance_Loop', f / 30 + 0.6, 1]], { pos: [-1.2, Y, 5.6], view: 35, expr: 'grin', tintC: tint }));
      out.push(perf(T, f, 'mayor', 51, [['Idle_Talking_Loop', f / 30, 1]], { pos: [1.9, Y, 4.6], mirror: true, view: 35, expr: 'shock', tintC: tint }));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'wish') for (const [t0, x] of [[86, -1.1], [96, 1.1], [60, 0.1]]) if (f >= t0 && f < t0 + 22) { const t = q((f - t0) / 22, 2); out.push(FX('wp' + t + x, (p) => { p.g.translate(150, 700); p.g.scale(0.9, 0.9); T.fxPuff(p, t); }, [x, Y + 1.25, 0.4], 0.4)); }
  if (S.id === 'morning' && f >= 160 && f < 205) { const t = q((f - 160) / 45, 2); out.push(FX('ws' + t, (p) => T.fxStars(p, t), [-1.1, Y + 2.0 + t * 1.5, 0.6], 0.7)); }
  if (S.id === 'shoes') { const t = q(((f - 218) / 18) % 1, 2); out.push(FX('ss' + t, (p) => T.fxStars(p, t), [-1.9, Y + 0.25, 1.9], 0.45)); out.push(FX('ss2' + t, (p) => T.fxStars(p, (t + 0.5) % 1), [-1.1, Y + 0.3, 1.9], 0.35)); }
  if (S.id === 'roof' && f >= 259 && f < 285) { const t = q((f - 259) / 26, 2); out.push(FX('rp' + t, (p) => { p.g.translate(150, 650); p.g.scale(2.2, 2.2); T.fxPuff(p, t); }, [-15, Y + 0.3, -7], 1.2)); }
  if (S.id === 'cow' && f >= 322 && f < 345) { const t = q((f - 322) / 23, 2); out.push(FX('cp' + t, (p) => { p.g.translate(150, 700); p.g.scale(1.6, 1.6); T.fxPuff(p, t); }, [4.9, Y + 0.1, -0.6], 0.8)); }
  if (S.id === 'mayor') { const t = q(((f - 372) / 40) % 1, 2); out.push(FX('ms' + t, (p) => T.fxStars(p, t), [0.5, Y + 2.7, 1.2], 0.8)); }
  if ((S.id === 'twist' && f >= 650) || S.id === 'finale') { const t = q((((f - 650) / 50) % 1 + 1) % 1, 2); out.push(FX('z' + t, (p) => T.fxZ(p, t), [0.5, Y + 2.35, -0.1], 0.55)); }
  return out;
};
