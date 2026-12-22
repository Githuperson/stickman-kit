// "The Men Who Advertised for Wives" - 1304 frames @30fps, timed to voice.wav (43.46 s).
// Phrase frames: 0-195 hook | 215-297 "1800s America" | 318-431 "moved west for gold" | 448-471 "land and a fresh start" | 476-620 "HUGE problem, more men than women"
// 625-695 "ridiculously difficult" | 717-733 "Their solution?" | 749-805 "Newspaper marriage adverts!" | 820-968 "describe themselves, jobs, land, wife"
// 989-1080 "letters, photographs" | 1094-1172 "if they liked each other... get married" | 1192-1303 "Forget Tinder... swiping through the newspaper"
import { camFromKeys, camChain, M as Mo, idle, blinkAt, q, ramp, clamp, lerp } from './motion.js';

export const FPS = 30, TOTAL = 1304, DECK = 6;
const Y = DECK;
export const SHOTS = [
  { id: 'cabin', a: 0, b: 205, light: 'cabin' },
  { id: 'town', a: 206, b: 310, light: 'golden' },
  { id: 'trail', a: 311, b: 447, light: 'morning' },
  { id: 'land', a: 448, b: 475, light: 'dawn' },
  { id: 'ratio', a: 476, b: 624, light: 'morning' },
  { id: 'reject', a: 625, b: 715, light: 'morning' },
  { id: 'press', a: 716, b: 815, light: 'office' },
  { id: 'write', a: 816, b: 980, light: 'cabin' },
  { id: 'reply', a: 981, b: 1055, light: 'parlour' },
  { id: 'mail', a: 1056, b: 1093, light: 'morning' },
  { id: 'wed', a: 1094, b: 1185, light: 'golden' },
  { id: 'swipe', a: 1186, b: 1303, light: 'dusk' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const smooth = Mo.smooth, back = Mo.back;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------- lights ----------
const BASE = {
  dusk: { az: 200, el: 15, sky: '#a89ac8', ground: '#7a5c48', hemi: 1.05, sun: '#ffb46c', sunI: 2.8, fog: '#f0b88c', fogNear: 45, fogFar: 520,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.26, shadowExt: 24 },
  morning: { az: 140, el: 42, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 700,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 24 },
  night: { az: 215, el: 38, sky: '#5a6cb4', ground: '#30345a', hemi: 0.95, sun: '#a9bcff', sunI: 1.35, fog: '#1f2854', fogNear: 22, fogFar: 380,
    skyTop: '#0b1030', skyHor: '#2c3c80', sunDisc: '#eef2ff', sunSize: 0.004, sat: 0.98, gain: '#d4dcff', waterDeep: '#1a2a5a', waterShal: '#3a5a9a', glint: '#c8d8ff', vig: 0.32, shadowExt: 20 },
  dawn: { az: 20, el: 9, sky: '#b6a4d4', ground: '#7a5c50', hemi: 1.0, sun: '#ffb878', sunI: 2.7, fog: '#f4c6a0', fogNear: 60, fogFar: 640,
    skyTop: '#5b6fb4', skyHor: '#ffc28a', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.12, gain: '#fff0e0', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.24, shadowExt: 26 },
};
export const LIGHTS = {
  ...BASE,
  golden: { ...BASE.dusk, el: 22, sunI: 2.6, fog: '#f4c898', skyTop: '#5a78c0', skyHor: '#ffcf90', sat: 1.14, shadowExt: 26 },
  cabin: { ...BASE.night, az: 180, el: 25, sky: '#8a6a5a', ground: '#4a3626', hemi: 1.15, sun: '#ffd6a0', sunI: 0.3, fog: '#2a1c1c', fogNear: 30, fogFar: 300, skyTop: '#241a30', skyHor: '#5a3a40', gain: '#ffe6c8', sat: 1.08, vig: 0.34, shadowExt: 14 },
  parlour: { ...BASE.night, az: 180, el: 25, sky: '#b08a8a', ground: '#5a3c34', hemi: 1.25, sun: '#ffe6c0', sunI: 0.3, fog: '#3a2428', fogNear: 30, fogFar: 300, skyTop: '#2a1c38', skyHor: '#6a4048', gain: '#fff0d8', sat: 1.1, vig: 0.3, shadowExt: 14 },
  office: { ...BASE.night, az: 180, el: 25, sky: '#8a8a7a', ground: '#4a4430', hemi: 1.2, sun: '#ffeec0', sunI: 0.3, fog: '#2a2a22', fogNear: 30, fogFar: 300, skyTop: '#1c2030', skyHor: '#4a4a40', gain: '#fff2d6', sat: 1.08, vig: 0.32, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- room anchors (interiors live far off to the east / south of the town) ----------
const CAB = [90, 0], PAR = [90, 40], OFF = [90, -40];

// ---------- cameras ----------
const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
// group x for the trail march (shot 'trail')
const trailX = (f) => -16 + (f - 311) * 0.04;   // 1.2 m/s: slow enough for a study-rate pan (<= 0.145 frame-widths/s) to follow the men
// Cameras follow the reference-short study (docs/CAMERA_STUDY.md): every shot is a constant-speed push / pull / pan at the measured rates, easing out only at its end. No kicks, no rests.
//   start pose + moves[]: move 'push' (toward look) | 'pull' (away) | 'pan' (sideways), pct = zoom %/s (push median 9.3, p90 22; pull median 8.7), drift = [right, up] frame-widths/s (pan median 0.043, p90 0.145).
const CAMS = {
  cabin:  { start: { pos: [CAB[0] - 2.6, 7.7, CAB[1] + 8.5], look: [CAB[0] + 0.3, 7.2, CAB[1]], fov: 42 }, segs: [{ b: 205, move: 'push', pct: 8, drift: [0.012, 0] }] },
  town:   { start: { pos: [-34, 22, 36], look: [0, 7, 0], fov: 50 }, segs: [{ b: 310, move: 'push', pct: 22 }] },
  trail:  { start: { pos: [-16, 7.4, -19.5], look: [-16, 8.5, -35.5], fov: 46 }, segs: [{ b: 447, move: 'push', pct: 4, drift: [0.12, 0] }] },
  land:   { start: { pos: [-12, 7.5, -27], look: [0, 8.4, -48], fov: 46 }, segs: [{ b: 475, move: 'pull', pct: 9, drift: [0.06, 0.01] }] },
  ratio:  { start: { pos: [-0.9, 7.5, 8.6], look: [-0.9, 7.6, 3.0], fov: 34 }, segs: [{ b: 560, move: 'pull', pct: 22 }, { b: 624, move: 'pull', pct: 9 }] },
  reject: { start: { pos: [0.0, 7.4, 6.8], look: [0, 7.4, 0], fov: 34 }, segs: [{ b: 715, move: 'push', pct: 9 }] },
  press:  { start: { pos: [OFF[0] - 3, 7.8, OFF[1] + 8.5], look: [OFF[0] + 0.3, 7.6, OFF[1]], fov: 42 }, segs: [{ b: 815, move: 'push', pct: 8 }] },
  write:  { start: { pos: [CAB[0] + 0.6, 7.6, CAB[1] + 6.0], look: [CAB[0] + 1.0, 7.5, CAB[1]], fov: 38 }, segs: [{ b: 980, move: 'push', pct: 6, drift: [0.02, 0] }] },
  reply:  { start: { pos: [PAR[0] + 2.8, 7.8, PAR[1] + 7.0], look: [PAR[0] + 0.1, 7.4, PAR[1]], fov: 40 }, segs: [{ b: 1055, move: 'push', pct: 11 }] },
  mail:   { start: { pos: [-24, 8.3, 9], look: [-27, 7.8, 0], fov: 46 }, segs: [{ b: 1093, move: 'pan', drift: [0.14, 0] }] },
  wed:    { start: { pos: [-3.8, 7.0, 11.5], look: [0, 8.2, 0], fov: 40 }, segs: [{ b: 1185, move: 'push', pct: 10 }] },
  swipe:  { start: { pos: [1.2, 7.7, 6.6], look: [0.5, 7.8, 0], fov: 36 }, segs: [{ b: 1262, move: 'push', pct: 7, taper: 0.3 }, { b: 1303, move: 'pull', pct: 18 }] },
};
export const camAt = (f) => { const S = shotAt(f), c = CAMS[S.id]; return camChain(f, c.start, c.segs, S.a); };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const FOC = { cabin: [CAB[0] + 0.3, 7.3, CAB[1]], town: [0, 7.4, 0], trail: [trailX(f), 7.7, -34], land: [-6, 8, -40], ratio: [0, 7.5, 0], reject: [0, 7.4, 0], press: [OFF[0] + 0.5, 7.8, OFF[1]], write: [CAB[0] + 1.2, 7.6, CAB[1] - 0.2], reply: [PAR[0] + 0.1, 7.5, PAR[1]], mail: [lerp(-27, 17, Mo.smooth(clamp((f - 1056) / 37))), 7.7, 0], wed: [0, 8.0, 0], swipe: [0.2, 7.8, 0] };
  const CIN = { cabin: 8, town: 2, trail: 3, land: 2, ratio: 4, reject: 8, press: 8, write: 7, reply: 8, mail: 3, wed: 8, swipe: 9 };
  return { focus: dist(C.pos, FOC[S.id]), cinf: CIN[S.id] };
};

// ---------- world ----------
export const buildWorld = async (E) => {
  const { THREE, scene, env, M, toon, add, tbox } = E, W = {}, rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  await window.wearLoad(['jacket_green', 'hat_straw', 'tunic_brown', 'cap_brown_gold', 'tunic_blue', 'hat_beanie_red', 'jacket_orange', 'hat_top_black', 'tunic_grey', 'scarf_red', 'suit_navy', 'glasses_round', 'tunic_cream', 'cap_kid_red', 'dress_pink', 'dress_blue', 'suit_grey']);
  const paths = {};
  const KKs = ['house', 'market', 'barracks', 'lumbermill', 'mill', 'watchtower', 'well', 'farm_plot', 'mountain', 'detail_treeA', 'detail_treeB', 'detail_treeC', 'detail_rocks', 'detail_hill', 'detail_forestA', 'forest', 'mine', 'wall_gate', 'wall_straight'];
  KKs.forEach((n) => (paths['kk_' + n] = `./lib/env/kk/${n}.gltf.glb`));
  const sets = {
    props: ['Barrel', 'Barrel_Apples', 'Bench', 'Pickaxe_Bronze', 'Coin_Pile', 'Coin_Pile_2', 'Scroll_1', 'Scroll_2', 'Candle_1', 'CandleStick', 'Table_Large', 'Chair_1', 'Bed_Twin1', 'Peg_Rack', 'Workbench', 'Workbench_Drawers', 'Bag', 'Pouch_Large', 'Chest_Wood', 'Anvil', 'Crate_Wooden', 'Mug', 'Bookcase_2', 'BookStand', 'Torch_Metal', 'Stall_Cart_Empty', 'Book_Stack_1', 'Book_Stack_2', 'BookGroup_Small_1', 'Bottle_1', 'Lantern_Wall', 'Rope_1', 'Bucket_Wooden_1', 'Key_Gold', 'Shelf_Simple', 'Cabinet', 'Banner_1', 'Stool', 'Table_Plate', 'Table_Fork', 'Pot_1', 'Cauldron', 'Whetstone', 'Axe_Bronze', 'Shield_Wooden'],
    nat: ['Pine_1', 'Pine_2', 'Pine_3', 'CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'DeadTree_1', 'DeadTree_2', 'Bush_Common', 'Bush_Common_Flowers', 'Flower_4_Group', 'Flower_3_Group', 'Grass_Common_Tall', 'Grass_Wispy_Tall', 'Rock_Medium_1', 'Rock_Medium_2', 'Rock_Medium_3', 'Mushroom_Common', 'TwistedTree_1', 'Fern_1', 'Plant_1_Big'],
    mv: ['Prop_Wagon', 'Prop_WoodenFence_Single', 'Prop_Crate', 'Prop_Chimney', 'Prop_Support', 'Prop_Vine1', 'Prop_Brick1'],
    hi: ['Fireplace', 'Curtains_Double', 'Window_Large1', 'Houseplant_1', 'Houseplant_3', 'Houseplant_5', 'Carpet_Round', 'Chair_2', 'Bookshelf', 'Table_RoundSmall', 'Stool', 'Light_Floor1', 'Drawer_2', 'Window_Small1', 'Door_3', 'Plate_1'],
  };
  for (const [set, names] of Object.entries(sets)) names.forEach((n) => (paths[set + '_' + n] = `./lib/env/${set}/${n}.glb`));
  const PH = ['Lantern_01', 'ArmChair_01', 'Sofa_01', 'Rockingchair_01', 'barrel_stove', 'mantel_clock_01', 'fancy_picture_frame_01', 'ornate_mirror_01', 'tea_set_01', 'wooden_bookshelf_worn', 'Chandelier_01', 'ClassicNightstand_01', 'GothicBed_01', 'vintage_grandfather_clock_01', 'ceramic_vase_01', 'Shelf_01', 'WoodenTable_02', 'dining_chair_02', 'jug_01', 'alarm_clock_01', 'stone_fire_pit', 'WoodenChair_01', 'planter_box_01', 'wooden_bowl_01', 'Barrel_01', 'desk_lamp_arm_01'];
  PH.forEach((n) => (paths['ph_' + n] = `./lib/env/ph/${n}/${n}.glb`));
  await Promise.all(Object.entries(paths).map(([k, u]) => env.load(k, u).catch((e) => console.warn('missing', k, e.message))));
  const P = (key, x, z, o = {}) => { if (!env.src[key]) return null; return env.place(key, { x, y: Y + (o.y || 0), z, ry: o.ry || 0, s: o.s || 1, tint: o.tint }); };
  for (const k of ['hill', 'hillFar', 'mount', 'snow']) { M[k].emissive = M[k].color.clone(); M[k].emissiveIntensity = 0.5; }

  // ---- ground: grass + dirt street ----
  const gm = M.grass.clone(); gm.map = M.grass.map.clone(); gm.map.repeat.set(220, 220); gm.map.needsUpdate = true;
  add(new THREE.CircleGeometry(700, 48), gm, 0, Y, 0, scene, { cast: false }).rotation.x = -Math.PI / 2;
  const dm = M.dirt.clone(); dm.map = M.dirt.map.clone(); dm.map.repeat.set(30, 1.2); dm.map.needsUpdate = true;
  const street = add(new THREE.PlaneGeometry(150, 9), dm, 0, Y + 0.03, 1.5, scene, { cast: false }); street.rotation.x = -Math.PI / 2;
  const trail = add(new THREE.PlaneGeometry(150, 5), dm, 0, Y + 0.03, -36, scene, { cast: false }); trail.rotation.x = -Math.PI / 2;

  // ---- town: north row faces +z, south row faces -z ----
  const S = 4.6;
  for (const [n, x, ry] of [['house', -22, 0.05], ['market', -11, -0.05], ['barracks', 2, 0], ['house', 14, 0.1], ['lumbermill', 26, -0.1], ['house', 38, 0], ['watchtower', 50, 0]]) P('kk_' + n, x, -9.5, { ry, s: n === 'watchtower' ? 4 : S });
  for (const [n, x, ry] of [['house', -24, Math.PI], ['mill', -9, Math.PI + 0.1], ['house', 6, Math.PI], ['house', 18, Math.PI - 0.08], ['market', 30, Math.PI]]) P('kk_' + n, x, 27, { ry, s: S });
  P('kk_well', -3.5, 2.4, { s: 4 });
  P('mv_Prop_Wagon', 7.5, 4.2, { s: 1.3, ry: 0.4 }); P('mv_Prop_Wagon', -17, 5.4, { s: 1.3, ry: -0.5 });
  for (const [x, z, ry] of [[-12, -5.6, 0], [10, -4.6, 0.3], [20, -5.5, 2.4], [-1, -4.8, 0]]) P('props_Barrel', x, z, { s: 1.3, ry });
  for (const [x, z] of [[-20.5, -5.2], [3.5, -5.4], [16, -5.0]]) P('props_Bench', x, z, { s: 1.3, ry: Math.PI });
  for (const [x, z, ry] of [[-14.5, -6.2, 0.2], [-7.5, -6.0, 0], [11.5, -6.1, 0.4], [26, -6.4, 0]]) P('props_Crate_Wooden', x, z, { s: 1.3, ry });
  P('props_Stall_Cart_Empty', -6, -6.6, { s: 1.5 }); P('props_Banner_1', 3.4, -6.2, { s: 1.4 });
  for (let i = 0; i < 24; i++) P('mv_Prop_WoodenFence_Single', -34 + i * 2.2, 21.5, { s: 1.4 });
  for (const [x, z] of [[-26, -5], [-4, 7.2], [9, 7.0], [34, -6], [22, 7.4]]) P('nat_Bush_Common_Flowers', x, z, { s: 1.4 });
  // rocks + mushrooms + flowers
  for (let i = 0; i < 16; i++) P(['nat_Rock_Medium_1', 'nat_Rock_Medium_2', 'nat_Rock_Medium_3'][i % 3], -36 + rnd() * 90, 32 + rnd() * 30, { s: 2.2 + rnd() * 2, ry: rnd() * 6 });
  for (let i = 0; i < 12; i++) P(['nat_Flower_4_Group', 'nat_Flower_3_Group', 'nat_Mushroom_Common'][i % 3], -30 + rnd() * 80, 8 + rnd() * 6, { s: 1.6, ry: rnd() * 6 });
  // trail dressing (pines, dead trees, rocks, gold-rush signs)
  for (let i = 0; i < 34; i++) { const x = -70 + rnd() * 150, z = -46 - rnd() * 40; P(['kk_detail_treeA', 'kk_detail_treeB', 'kk_detail_treeC'][i % 3], x, z, { s: 5.5 + rnd() * 2.5, ry: rnd() * 6 }); }
  for (let i = 0; i < 12; i++) P('kk_detail_rocks', -60 + rnd() * 120, -42 - rnd() * 3, { s: 1.6 + rnd() * 1.2, ry: rnd() * 6 });
  for (let i = 0; i < 14; i++) P(['nat_Bush_Common', 'nat_Fern_1', 'nat_Plant_1_Big'][i % 3], -60 + rnd() * 120, -40 - rnd() * 2, { s: 1.4, ry: rnd() * 6 });
  P('kk_farm_plot', 2, -50, { s: 5 }); P('kk_house', 9, -58, { s: S, ry: -0.3 }); P('kk_mine', 30, -56, { s: 5 }); P('kk_house', -36, -44, { s: S, ry: 0.5 }); P('kk_farm_plot', 14, -52, { s: 5 }); P('kk_house', 4, -58, { s: S, ry: 0 });
  for (let i = 0; i < 22; i++) { const a = rnd() * Math.PI * 2, r = 45 + rnd() * 70, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > -40 && z < 40 && Math.abs(x) < 60) continue; P(['kk_detail_treeA', 'kk_detail_treeB', 'kk_detail_treeC'][i % 3], x, z, { s: 5.5 + rnd() * 3, ry: rnd() * 6 }); }
  // far hills + mountains
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 230 + (i % 3) * 40; const h = add(new THREE.SphereGeometry(55 + (i % 4) * 12, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, Y - 22, Math.sin(a) * d, scene, { cast: false }); h.scale.y = 0.55; }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2, d = 520; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, Y - 4, Math.sin(a) * d); scene.add(g); const hh = 130 + (i % 3) * 40;
    add(new THREE.ConeGeometry(120, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(36, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); }
  P('kk_mountain', -10, -90, { s: 14 });
  // tumbleweed
  const tw = add(new THREE.IcosahedronGeometry(0.4, 1), toon({ color: '#b98d4c' }), 0, Y + 0.55, 4, scene); W.tumble = tw; tw.visible = false;
  // gold pile + props that pop in
  W.gold = P('props_Coin_Pile', -8.0, -30.6, { s: 3.6 }); W.gold2 = P('props_Coin_Pile_2', -9.4, -30.2, { s: 2.8 }); W.pick = P('props_Pickaxe_Bronze', -6.8, -30.4, { s: 2.6, ry: 0.6 });
  W.goldG = [W.gold, W.gold2, W.pick];

  // ---- interiors ----
  const room = (cx, cz, wallMat, floorMat, w = 11, d = 9, h = 4.6) => {
    const g = new THREE.Group(); scene.add(g);
    add(tbox(w, 0.12, d, 2), floorMat, cx, Y + 0.02, cz, g, { cast: false });
    add(tbox(w, h, 0.25, 3), wallMat, cx, Y + h / 2, cz - d / 2, g); add(tbox(0.25, h, d, 3), wallMat, cx - w / 2, Y + h / 2, cz, g); add(tbox(0.25, h, d, 3), wallMat, cx + w / 2, Y + h / 2, cz, g);
    add(tbox(w, 0.22, 0.3, 2), M.beam, cx, Y + h - 0.11, cz - d / 2 + 0.2, g, { cast: false });
    for (const k of [-1, 0, 1]) add(tbox(0.3, 0.3, d, 2), M.beam, cx + k * w * 0.36, Y + h - 0.15, cz, g, { cast: false });
    for (const k of [-1, 1]) add(tbox(0.3, h, 0.3, 2), M.beam, cx + k * (w / 2 - 0.15), Y + h / 2, cz - d / 2 + 0.2, g);
    return g;
  };
  W.cabin = room(CAB[0], CAB[1], M.plaster2, M.plank);
  W.parlour = room(PAR[0], PAR[1], M.plaster, M.plank);
  W.office = room(OFF[0], OFF[1], M.plaster2, M.plank);
  // cabin (lonely man): table with candle + letters, crumpled paper, bed, stove, dog
  P('props_Table_Large', CAB[0] + 1.6, CAB[1] - 1.4, { s: 1.3, ry: 0.15 }); P('props_Chair_1', CAB[0] + 0.1, CAB[1] - 1.4, { s: 1.3, ry: 1.3 });
  P('props_CandleStick', CAB[0] + 1.4, CAB[1] - 1.3, { y: 1.45, s: 1.4 }); P('props_Scroll_1', CAB[0] + 2.0, CAB[1] - 1.1, { y: 1.45, s: 1.3, ry: 0.6 }); P('props_Book_Stack_1', CAB[0] + 2.6, CAB[1] - 1.5, { y: 1.45, s: 1.3 });
  P('props_Mug', CAB[0] + 1.0, CAB[1] - 1.0, { y: 1.45, s: 1.3 }); P('props_Bottle_1', CAB[0] + 2.4, CAB[1] - 0.8, { y: 1.45, s: 1.3 });
  P('props_Bed_Twin1', CAB[0] - 4.2, CAB[1] - 2.8, { s: 1.4, ry: Math.PI / 2 }); P('ph_barrel_stove', CAB[0] + 4.3, CAB[1] - 2.8, { s: 1.5 }); P('ph_Rockingchair_01', CAB[0] - 3.6, CAB[1] + 1.4, { s: 1.4, ry: 0.9 });
  P('props_Peg_Rack', CAB[0] - 1.5, CAB[1] - 4.3, { y: 1.8, s: 1.4 }); P('ph_mantel_clock_01', CAB[0] - 0.3, CAB[1] - 4.2, { y: 2.8, s: 1.3 }); P('props_Lantern_Wall', CAB[0] + 3.0, CAB[1] - 4.2, { y: 2.7, s: 1.3 });
  P('hi_Window_Small1', CAB[0] + 1.0, CAB[1] - 4.3, { y: 1.6, s: 0.9 }); P('hi_Houseplant_3', CAB[0] - 4.6, CAB[1] + 2.8, { s: 0.7 }); P('ph_Lantern_01', CAB[0] + 0.8, CAB[1] - 0.2, { s: 1.3 });
  P('props_Chest_Wood', CAB[0] - 3.4, CAB[1] - 3.8, { s: 1.3 }); P('ph_jug_01', CAB[0] + 3.4, CAB[1] - 3.9, { s: 1.3 }); P('props_Barrel', CAB[0] + 4.4, CAB[1] + 0.6, { s: 1.3 });
  W.balls = []; for (let i = 0; i < 9; i++) { const b = add(new THREE.IcosahedronGeometry(0.17, 0), toon({ color: '#f1e8d2' }), CAB[0] - 0.8 + rnd() * 3.2, Y + 0.17, CAB[1] + 0.4 + rnd() * 1.6, scene); b.rotation.set(rnd() * 3, rnd() * 3, 0); b.visible = false; W.balls.push(b); }
  W.table2 = [P('kk_farm_plot', CAB[0] + 1.7, CAB[1] - 1.5, { y: 1.45, s: 0.4 }), P('kk_house', CAB[0] + 2.3, CAB[1] - 1.6, { y: 1.45, s: 0.26 })]; W.table2.forEach((o) => o && (o.visible = false));
  W.deskPick = P('props_Pickaxe_Bronze', CAB[0] + 1.3, CAB[1] - 1.0, { y: 1.5, s: 1.4, ry: 1.2 }); if (W.deskPick) W.deskPick.visible = false;
  // parlour (woman): sofa, armchair, fireplace, curtains, tea, mirror, chandelier
  P('hi_Fireplace', PAR[0] - 2.0, PAR[1] - 4.1, { s: 0.7 }); P('hi_Curtains_Double', PAR[0] + 2.8, PAR[1] - 4.2, { y: 1.0, s: 0.7 }); P('hi_Window_Large1', PAR[0] + 2.8, PAR[1] - 4.35, { y: 0.8, s: 0.7 });
  P('ph_Sofa_01', PAR[0] - 3.0, PAR[1] + 0.2, { s: 1.4, ry: Math.PI / 2 }); P('ph_ArmChair_01', PAR[0] + 3.7, PAR[1] - 1.2, { s: 1.4, ry: -Math.PI / 2 - 0.4 }); P('hi_Carpet_Round', PAR[0], PAR[1] + 0.5, { s: 0.7, y: 0.03 });
  P('hi_Table_RoundSmall', PAR[0] + 1.4, PAR[1] - 1.5, { s: 0.65 }); P('ph_tea_set_01', PAR[0] + 1.4, PAR[1] - 1.5, { y: 1.0, s: 1.2 }); P('hi_Chair_2', PAR[0] + 0.1, PAR[1] - 1.4, { s: 0.65, ry: 1.2 });
  P('ph_ornate_mirror_01', PAR[0] + 4.8, PAR[1] + 1.2, { y: 1.2, s: 1.3, ry: -Math.PI / 2 }); P('ph_fancy_picture_frame_01', PAR[0] - 4.0, PAR[1] - 4.2, { y: 2.6, s: 1.5 }); P('ph_vintage_grandfather_clock_01', PAR[0] - 4.6, PAR[1] - 3.4, { s: 1.4, ry: 0.3 });
  P('ph_wooden_bookshelf_worn', PAR[0] + 4.6, PAR[1] - 3.6, { s: 1.4, ry: -Math.PI / 2 }); P('hi_Houseplant_1', PAR[0] - 4.6, PAR[1] + 3.2, { s: 0.7 }); P('ph_ceramic_vase_01', PAR[0] - 1.0, PAR[1] - 3.9, { y: 1.0, s: 1.2 });
  P('ph_Chandelier_01', PAR[0], PAR[1] - 0.5, { y: 2.6, s: 1.6 }); P('ph_ClassicNightstand_01', PAR[0] + 3.7, PAR[1] + 2.4, { s: 1.4, ry: -Math.PI / 2 }); P('ph_alarm_clock_01', PAR[0] + 3.7, PAR[1] + 2.4, { y: 1.1, s: 1.2 });
  // press office: workbench, shelves, barrels, crates, the press itself
  P('props_Workbench', OFF[0] - 3.5, OFF[1] - 3.2, { s: 1.4 }); P('props_Bookcase_2', OFF[0] + 4.3, OFF[1] - 3.2, { s: 1.4, ry: -Math.PI / 2 }); P('props_Barrel', OFF[0] - 4.4, OFF[1] + 0.6, { s: 1.3 }); P('props_Barrel', OFF[0] - 4.4, OFF[1] + 2.0, { s: 1.3 });
  P('props_Crate_Wooden', OFF[0] + 4.3, OFF[1] + 0.6, { s: 1.3 }); P('props_Crate_Wooden', OFF[0] + 4.3, OFF[1] + 1.9, { s: 1.3, ry: 0.3 }); P('props_BookStand', OFF[0] - 2.2, OFF[1] - 3.6, { s: 1.3 }); P('props_Chest_Wood', OFF[0] + 2.4, OFF[1] - 3.8, { s: 1.3 });
  P('props_Scroll_2', OFF[0] - 3.5, OFF[1] - 3.2, { y: 1.5, s: 1.3 }); P('props_Book_Stack_2', OFF[0] - 2.8, OFF[1] - 3.1, { y: 1.5, s: 1.3 }); P('props_Lantern_Wall', OFF[0] - 1.0, OFF[1] - 4.2, { y: 2.7, s: 1.3 }); P('props_Lantern_Wall', OFF[0] + 1.6, OFF[1] - 4.2, { y: 2.7, s: 1.3 });
  P('props_Anvil', OFF[0] - 4.6, OFF[1] - 1.4, { s: 1.2 }); P('ph_desk_lamp_arm_01', OFF[0] - 3.4, OFF[1] - 3.2, { y: 1.5, s: 1.2 }); P('props_Bucket_Wooden_1', OFF[0] + 3.4, OFF[1] + 2.6, { s: 1.2 }); P('props_Banner_1', OFF[0] + 0.2, OFF[1] - 4.3, { y: 1.2, s: 1.3 });
  // the press: bed + platen + lever (primitive), plus a stack of papers (3D)
  const press = new THREE.Group(); press.position.set(OFF[0] + 1.6, Y, OFF[1] - 1.6); scene.add(press); W.press = press;
  add(tbox(2.4, 0.9, 1.4, 1.5), M.beam, 0, 0.45, 0, press); add(tbox(1.8, 0.14, 1.1, 1.5), toon({ color: '#d8d0c0' }), 0, 0.98, 0, press);
  for (const s of [-1, 1]) add(tbox(0.16, 1.7, 0.16, 1.5), M.iron, s * 1.0, 1.7, -0.5, press);
  W.platen = add(tbox(1.9, 0.18, 1.2, 1.5), M.iron, 0, 2.2, -0.2, press); const lev = add(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), M.iron, 0.9, 2.2, -0.2, press); lev.rotation.z = Math.PI / 2; W.lever = lev;
  W.stack = []; for (let i = 0; i < 6; i++) { const sh = add(tbox(1.0, 0.045, 0.75, 1), toon({ color: '#efe6cf' }), OFF[0] - 0.3, Y + 0.9 + i * 0.05, OFF[1] + 0.6, scene); sh.visible = false; sh.rotation.y = (i - 3) * 0.08; W.stack.push(sh); }
  // lights
  W.lamp = new THREE.PointLight('#ffb15a', 0, 24, 1.5); scene.add(W.lamp);
  W.lamp2 = new THREE.PointLight('#ffd49a', 0, 18, 1.6); scene.add(W.lamp2);
  // animals (CC0 skinned rigs)
  const R = window.rigs, AN = ['Cow', 'ShibaInu', 'Horse', 'Horse_White', 'Donkey', 'Fox', 'Deer', 'Alpaca', 'Husky', 'Wolf', 'Bull', 'Stag'];
  for (const k of AN) await R.load(k, `./lib/animals/${k}.glb`);
  W.a = {}; for (const k of AN) W.a[k] = R.make(k);
  // wedding arch + petals ground
  const arch = new THREE.Group(); arch.position.set(0, Y, -2.6); scene.add(arch); W.arch = arch;
  for (const s of [-1, 1]) add(tbox(0.24, 3.4, 0.24, 1.5), M.beam, s * 1.5, 1.7, 0, arch); add(tbox(3.4, 0.28, 0.28, 1.5), M.beam, 0, 3.4, 0, arch);
  const hm = add(new THREE.TorusGeometry(1.5, 0.12, 8, 24, Math.PI), toon({ color: '#d9507a' }), 0, 3.4, 0, arch);
  for (let i = 0; i < 14; i++) { const a = i / 13 * Math.PI, f = add(new THREE.IcosahedronGeometry(0.17, 0), toon({ color: ['#ff8fb0', '#fff4c0', '#ffffff'][i % 3] }), Math.cos(a) * 1.5, 3.4 + Math.sin(a) * 0.9 * 0.9, 0, arch); }
  const _wb = []; for (const [x, z, ry] of [[-3.6, 2.6, 0.2], [3.6, 2.6, -0.2], [-3.6, 4.6, 0.2], [3.6, 4.6, -0.2]]) _wb.push(P('props_Bench', x, z, { s: 1.4, ry: ry + Math.PI }));
  W.weddingProps = [..._wb];
  for (const [x, z] of [[-1.9, -3.2], [1.9, -3.2], [-3.4, -1.6], [3.4, -1.6]]) W.weddingProps.push(P('nat_Flower_4_Group', x, z, { s: 0.7 }));
  for (const [x, z] of [[-2.6, -3.4], [2.6, -3.4]]) W.weddingProps.push(P('nat_Bush_Common_Flowers', x, z, { s: 1.0 }));
  return W;
};

// ---------- animation of world props ----------
const lerpPos = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const updateWorld = (f, W) => {
  const S = shotAt(f), t = f / 30, R = window.rigs, A = W.a, hide = (k, p = {}) => R.pose(A[k], { x: 400, y: Y, z: 400, s: 0.001, blend: [['Idle', 0, 1]], visible: false, ...p });
  // room lights
  const inCab = S.id === 'cabin' || S.id === 'write', inPar = S.id === 'reply', inOff = S.id === 'press';
  W.arch.visible = S.id === 'wed'; W.weddingProps.forEach((o) => o && (o.visible = S.id === 'wed'));
  W.lamp.intensity = inCab ? 70 : inPar ? 60 : inOff ? 70 : 0; W.lamp.position.set(inCab ? CAB[0] + 1.2 : inPar ? PAR[0] - 0.2 : OFF[0] + 0.2, Y + 3.2, inCab ? CAB[1] + 0.6 : inPar ? PAR[1] + 1.4 : OFF[1] + 1.6);
  W.lamp2.intensity = inCab ? 28 : inPar ? 26 : inOff ? 26 : 0; W.lamp2.position.set(inCab ? CAB[0] - 2.5 : inPar ? PAR[0] + 2.8 : OFF[0] - 3, Y + 2.4, inCab ? CAB[1] - 0.5 : inPar ? PAR[1] - 2 : OFF[1] - 1.5);
  // crumpled paper balls pile up during the hook
  W.balls.forEach((b, i) => { b.visible = S.id === 'cabin' && f >= 6 + i * 14; });
  // gold pile pops in at "gold"
  const gp = Mo.back(clamp((f - 400) / 14), 2); W.goldG.forEach((o, i) => { if (!o) return; o.visible = f >= 400 && f < 448; o.scale.setScalar(Math.max(0.001, gp * [3.6, 2.8, 2.6][i])); });
  // desk props pop for "jobs" / "land"
  const jp = Mo.back(clamp((f - 870) / 14), 2), lp = Mo.back(clamp((f - 903) / 14), 2);
  if (W.deskPick) { W.deskPick.visible = S.id === 'write' && f >= 870; W.deskPick.scale.setScalar(Math.max(0.001, jp * 1.4)); }
  W.table2.forEach((o, i) => { if (!o) return; o.visible = S.id === 'write' && f >= 903; o.scale.setScalar(Math.max(0.001, lp * [0.4, 0.26][i])); });
  // press: lever pulls on "adverts" (f ~ 770-805), paper stack grows
  const pull = Mo.anticip(clamp((f - 752) / 22)); W.platen.position.y = 2.2 - 0.55 * Math.sin(pull * Math.PI) ** 2; W.lever.rotation.x = Math.sin(pull * Math.PI) * 0.5;
  W.stack.forEach((sh, i) => { sh.visible = S.id === 'press' && f >= 760 + i * 8; });
  // tumbleweed rolls across the 'reject' street
  W.tumble.visible = S.id === 'reject' && f >= 660; if (W.tumble.visible) { const u = (f - 660) / 55; W.tumble.position.set(-10 + u * 18, Y + 0.4 + Math.abs(Math.sin(u * 14)) * 0.12, 1.6); W.tumble.rotation.z = -u * 16; W.tumble.rotation.x = u * 3; }
  // ---------- animals ----------
  const out = (k) => hide(k);
  // dog sleeps by the cabin stove, trots in town, sits at the wedding
  if (S.id === 'cabin' || S.id === 'write') R.pose(A.ShibaInu, { x: CAB[0] - 1.8, y: Y, z: CAB[1] + 1.8, yaw: 0.8, s: 0.27, blend: [['Idle_2', t, 1]] });
  else if (S.id === 'town') { const u = clamp((f - 206) / 104); R.pose(A.ShibaInu, { x: -14 + 22 * u, y: Y, z: 4.5, yaw: Math.PI / 2, s: 0.27, blend: [['Walk', t, 1]] }); }
  else if (S.id === 'trail') R.pose(A.ShibaInu, { x: trailX(f) + 1.0, y: Y, z: -31.8, yaw: Math.PI / 2, s: 0.27, blend: [['Walk', t * 1.0, 1]] });
  else if (S.id === 'reject') R.pose(A.ShibaInu, { x: 3.2, y: Y, z: 3.6, yaw: -0.4, s: 0.27, blend: [['Idle', t, 1]] });
  else if (S.id === 'wed') R.pose(A.ShibaInu, { x: 1.4, y: Y, z: 3.2, yaw: 0.2, s: 0.27, blend: [['Idle_2', t, 1]] });
  else if (S.id === 'swipe') R.pose(A.ShibaInu, { x: -2.6, y: Y, z: 3.4, yaw: 0.5, s: 0.27, blend: [['Idle', t, 1]] });
  else out('ShibaInu');
  // town: cow grazing, horse + white horse, donkey; ratio / reject keep a horse at the rail
  const townish = ['town', 'ratio', 'reject', 'swipe', 'wed'].includes(S.id);
  R.pose(A.Cow, { x: townish ? -19 : 400, y: Y, z: 7.6, yaw: 0.6, s: 0.46, blend: [['Eating', t, 1]], visible: townish });
  R.pose(A.Horse_White, { x: townish ? 12.5 : 400, y: Y, z: -3.3, yaw: 2.4, s: 0.54, blend: [['Idle_Headlow', t, 0.6], ['Eating', t, 0.4]], visible: townish });
  R.pose(A.Donkey, { x: townish ? 22 : 400, y: Y, z: 7.4, yaw: -2.2, s: 0.48, blend: [['Idle', t, 1]], visible: townish });
  R.pose(A.Alpaca, { x: S.id === 'ratio' || S.id === 'swipe' ? -13.5 : 400, y: Y, z: 3.8, yaw: 0.5, s: 0.4, blend: [['Idle', t, 1]], visible: S.id === 'ratio' || S.id === 'swipe' });
  R.pose(A.Husky, { x: S.id === 'ratio' ? 6.5 : 400, y: Y, z: 3.4, yaw: -0.8, s: 0.27, blend: [['Idle', t + 3, 1]], visible: S.id === 'ratio' });
  // trail: horse pulls the wagon (wagon is a placed model moved here), donkey + bull follow
  const tx = trailX(f), onTrail = S.id === 'trail';
  R.pose(A.Horse, { x: onTrail ? tx + 3.0 : 400, y: Y, z: -36.4, yaw: Math.PI / 2, s: 0.54, blend: [['Walk', t * 0.8, 1]], visible: onTrail });
  R.pose(A.Bull, { x: onTrail ? tx - 3.4 : 400, y: Y, z: -35.4, yaw: Math.PI / 2, s: 0.5, blend: [['Walk', t * 0.73, 1]], visible: onTrail });
  // wolf + fox + deer + stag watch from the trees on the trail / land
  R.pose(A.Wolf, { x: onTrail ? tx + 9 : 400, y: Y, z: -43, yaw: -0.5, s: 0.3, blend: [['Idle', t, 1]], visible: onTrail });
  R.pose(A.Fox, { x: onTrail ? tx - 6 : 400, y: Y, z: -42, yaw: 0.6, s: 0.3, blend: [['Idle', t + 1, 1]], visible: onTrail });
  R.pose(A.Deer, { x: S.id === 'land' || S.id === 'wed' ? (S.id === 'wed' ? -6.4 : 9) : 400, y: Y, z: S.id === 'wed' ? -4.4 : -46, yaw: S.id === 'wed' ? 0.7 : -0.5, s: 0.42, blend: [['Idle', t, 1]], visible: S.id === 'land' || S.id === 'wed' });
  R.pose(A.Stag, { x: S.id === 'land' || S.id === 'wed' ? (S.id === 'wed' ? 6.8 : 14) : 400, y: Y, z: S.id === 'wed' ? -4.0 : -48, yaw: S.id === 'wed' ? -0.7 : -0.8, s: 0.42, blend: [['Idle_Headlow', t, 1]], visible: S.id === 'land' || S.id === 'wed' });
  // stagecoach: wagon model + galloping horse pair (mail shot)
  const mu = clamp((f - 1056) / 38), mx = lerp(-32, 18, Mo.smooth(mu));
  if (S.id === 'mail') { R.pose(A.Horse, { x: mx + 4.6, y: Y, z: 1.2, yaw: Math.PI / 2, s: 0.54, blend: [['Gallop', t * 1.6, 1]] }); R.pose(A.Husky, { x: mx - 8, y: Y, z: 3.4, yaw: Math.PI / 2, s: 0.27, blend: [['Gallop', t * 2, 1]], visible: true }); R.pose(A.Horse_White, { x: mx + 4.6, y: Y, z: -1.4, yaw: Math.PI / 2, s: 0.54, blend: [['Gallop', t * 1.6 + 0.2, 1]], visible: true }); }
  // moving wagon objects
  if (!W.wagon) { W.wagon = window.env.place('mv_Prop_Wagon', { x: 400, y: Y, z: 0, s: 1.5 }); }
  if (S.id === 'trail') W.wagon.position.set(tx - 0.2, Y, -36.4), W.wagon.rotation.y = Math.PI / 2;
  else if (S.id === 'mail') W.wagon.position.set(mx - 1.2, Y, 0), W.wagon.rotation.y = Math.PI / 2;
  else W.wagon.position.set(400, Y, 0);
};
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: 0, old: false, braceFall: 0, helmet: null });

// ---------- cast ----------
const P = () => window.Puppet;
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const tintFor = (S) => ({ dusk: '#ffe0c4', golden: '#ffe9cc', morning: '#ffffff', dawn: '#ffe6cf', cabin: '#ffe2bc', parlour: '#ffe6c8', office: '#ffe8c4' }[S.light] || '#ffffff');
const perf = (T, f, who, seed, blend, { view = 70, mirror = false, expr = 'neutral', pos, tintC, look = 0, extra = {}, opt = {} }) => {
  const o = { ...P().opts(blend, { view, mirror }), expr, seed, blink: blinkAt(f, seed), facing: mirror ? -1 : 1, look, ...opt };
  return R(T, who, o, pos, { tint: tintC, ...extra });
};
const walkX = (f, f0, x0, x1, speed = 1.5) => { const d = Math.sign(x1 - x0) || 1, t = Math.max(0, f - f0) / 30 * speed, L = Math.abs(x1 - x0); return { x: x0 + d * Math.min(t, L), walking: t < L, arrive: f0 + L / speed * 30 }; };
const MALE = ['miner1', 'miner2', 'miner3', 'cowhand', 'lonely', 'editor', 'newsboy', 'groom'];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintFor(S), t = f / 30;
  switch (S.id) {
    case 'cabin': {
      // desperate man at the table: slumps, writes, holds up the ad
      const ex = f < 60 ? 'pained' : f < 120 ? 'nervous' : f < 170 ? 'pained' : 'tired';
      out.push(perf(T, f, 'lonelyIn', 21, [[f < 100 ? 'Idle_Loop' : 'Interact', t, 1]], { pos: [CAB[0] - 0.2, Y, CAB[1] + 0.2], view: 40, expr: ex, tintC: tint, look: 0.3, opt: { tilt: f < 60 ? 2 : 0 } }));
      break;
    }
    case 'town': {
      const dirs = [[-26, 4.6, 1.2, 'miner1', 31], [26, 5.2, -1.1, 'cowhand', 32], [-16, -4.0, 1.0, 'miner3', 33], [22, -3.4, -1.3, 'miner2', 34]];
      for (const [x0, z, sp, who, seed] of dirs) { const x = x0 + sp * (f - 206) / 30; out.push(perf(T, f, who, seed, [['Walk_Loop', (f - 206) / 30, 1]], { pos: [x, Y, z], mirror: sp < 0, expr: 'smile', tintC: tint })); }
      out.push(perf(T, f, 'lady', 35, [['Walk_Loop', (f - 206) / 30, 1]], { pos: [6 + 1.0 * (f - 206) / 30 - 8, Y, 1.0], expr: 'smile', tintC: tint }));
      out.push(perf(T, f, 'editor', 36, [['Idle_Talking_Loop', t, 1]], { pos: [-2.6, Y, 3.4], view: 40, expr: 'smile', tintC: tint }));
      break;
    }
    case 'trail': {
      const gx = trailX(f);
      [['miner1', -1.6, 41], ['miner3', -0.6, 42], ['miner2', 0.8, 43], ['cowhand', 1.9, 44]].forEach(([who, dx, seed], i) => out.push(perf(T, f, who, seed, [['Walk_Carry_Loop', (f - 311 + i * 5) / 30 * 0.73, 1]], { pos: [gx + dx, Y, -33.2 - (i % 2) * 0.7], view: 80, expr: f > 395 && who === 'miner1' ? 'laugh' : 'smile', tintC: tint, opt: { amount: 0.8 } })));
      out.push(perf(T, f, 'lonely', 45, [['Walk_Loop', (f - 311) / 30 * 0.73, 1]], { pos: [gx - 2.6, Y, -33.0], view: 80, expr: f < 380 ? 'smile' : 'laugh', tintC: tint }));
      break;
    }
    case 'land': {
      out.push(perf(T, f, 'lonely', 45, [['Idle_Loop', t, 1]], { pos: [-7.5, Y, -34.4], view: 60, expr: 'grin', tintC: tint, look: 0.6 }));
      out.push(perf(T, f, 'miner1', 41, [['Idle_Talking_Loop', t, 1]], { pos: [-9.0, Y, -33.6], view: 60, expr: 'smile', tintC: tint, look: 0.5 }));
      break;
    }
    case 'ratio': {
      const grid = [[-2.1, 2.2], [2.3, 2.0], [-3.4, -0.6], [-1.3, -0.9], [1.0, -0.8], [3.2, -0.5], [-3.7, -3.6], [-1.9, -3.8], [0, -3.7], [1.9, -3.9], [3.7, -3.5]], who = ['miner1', 'miner2', 'cowhand', 'miner3', 'editor', 'groom', 'newsboy', 'miner2', 'miner1', 'cowhand', 'miner3'];
      grid.forEach(([x, z], i) => out.push(perf(T, f, who[i], 51 + i, [['Idle_Loop', t + i * 0.7, 1]], { pos: [x, Y, z], view: 30 + i * 4, mirror: x > 0, expr: f > 497 ? (i % 2 ? 'nervous' : 'pained') : 'smile', tintC: tint, look: -Math.sign(x) * 0.7, opt: { amount: 0.6 } })));
      out.push(perf(T, f, 'lonely', 50, [['Idle_Talking_Loop', t, 1]], { pos: [-0.9, Y, 3.0], view: 25, expr: f < 497 ? 'smile' : 'shock', tintC: tint, look: 0.6 }));
      out.push(perf(T, f, 'lady', 59, [['Idle_Loop', t, 1]], { pos: [0.6, Y, 0.6], view: 20, expr: f < 497 ? 'smile' : 'nervous', tintC: tint, look: -0.4 }));
      break;
    }
    case 'reject': {
      const lx = f < 700 ? -0.35 : -0.35 - (f - 700) * 0.01;
      out.push(perf(T, f, 'lonely', 60, [['Idle_Talking_Loop', t, f < 668 ? 1 : 0.2], ['Idle_Rail_Call', t, f < 668 ? 0 : 0.8]], { pos: [lx, Y, 0.4], view: 50, expr: f < 660 ? 'grin' : 'pained', tintC: tint, look: 0.5 }));
      const w = walkX(f, 690, 0.85, 8.5, 1.5);
      out.push(perf(T, f, 'lady', 61, f < 690 ? [['Idle_No_Loop', t, 1]] : [['Walk_Loop', (f - 690) / 30, 1]], { pos: [w.x, Y, 0.2], view: 50, mirror: f >= 690, expr: f < 690 ? 'stern' : 'stubborn', tintC: tint, look: f < 690 ? -0.3 : 0 }));
      break;
    }
    case 'press': {
      out.push(perf(T, f, 'editor', 71, [['Idle_Talking_Loop', t, 1]], { pos: [OFF[0] - 0.1, Y, OFF[1] + 0.6], view: 35, expr: f < 749 ? 'grin' : 'laugh', tintC: tint, look: 0.4 }));
      out.push(perf(T, f, 'newsboy', 72, f > 780 ? [['Yes', ((f - 780) / 30) % 1.2, 1]] : [['Idle_Loop', t, 1]], { pos: [OFF[0] + 1.6, Y, OFF[1] + 1.0], view: 30, mirror: true, expr: f > 780 ? 'laugh' : 'smile', tintC: tint, look: -0.4 }));
      break;
    }
    case 'write': {
      const ex = f < 868 ? 'grin' : f < 930 ? 'smile' : 'relief';
      out.push(perf(T, f, 'lonelyIn', 21, [[f < 868 ? 'Idle_Talking_Loop' : 'Interact', t, 1]], { pos: [CAB[0] + 0.5, Y, CAB[1] + 0.3], view: 35, expr: ex, tintC: tint, look: 0.3 }));
      break;
    }
    case 'reply': {
      out.push(perf(T, f, 'lady', 81, [[f < 1030 ? 'Interact' : 'Idle_Talking_Loop', t, 1]], { pos: [PAR[0] + 0.1, Y, PAR[1] + 0.1], view: 40, mirror: true, expr: f < 1030 ? 'smile' : 'relief', tintC: tint, look: -0.3 }));
      break;
    }
    case 'mail': {
      out.push(perf(T, f, 'newsboy', 72, [['Idle_Rail_Call', t, 1]], { pos: [lerp(-32, 18, Mo.smooth(clamp((f - 1056) / 38))) - 1.4, Y + 1.5, 0.0], view: 80, expr: 'laugh', tintC: tint }));
      out.push(perf(T, f, 'miner3', 82, [['Yes', t, 1]], { pos: [-4.0, Y, 3.4], view: 40, expr: 'grin', tintC: tint }));
      break;
    }
    case 'wed': {
      const a = walkX(f, 1094, -2.3, -0.55, 1.2), b = walkX(f, 1094, 2.3, 0.55, 1.2);
      const arrived = f > a.arrive;
      out.push(perf(T, f, 'groom', 91, arrived ? [['Idle_Loop', t, 1]] : [['Walk_Loop', (f - 1094) / 30, 1]], { pos: [a.x, Y, -0.8], view: 60, expr: 'grin', tintC: tint, look: 0.4 }));
      out.push(perf(T, f, 'bride', 92, arrived ? [['Idle_Loop', t, 1]] : [['Walk_Loop', (f - 1094) / 30, 1]], { pos: [b.x, Y, -0.8], view: 60, mirror: true, expr: 'smile', tintC: tint, look: -0.4 }));
      out.push(perf(T, f, 'pastor', 93, [['Idle_Talking_Loop', t, 1]], { pos: [0, Y, -2.2], view: 10, expr: 'smile', tintC: tint }));
      const guests = [['lady2', -3.3, 0.8, 94], ['miner1', -4.6, 2.0, 95], ['cowhand', 3.3, 0.9, 96], ['newsboy', 4.6, 2.2, 97], ['miner3', -2.6, 3.4, 98], ['editor', 2.8, 3.6, 99]];
      guests.forEach(([who, x, z, seed], i) => out.push(perf(T, f, who, seed, [[f > 1132 ? 'Dance_Loop' : 'Idle_Loop', t + i * 0.4, 1]], { pos: [x, Y, z], view: 40, mirror: x > 0, expr: f > 1132 ? 'laugh' : 'smile', tintC: tint })));
      break;
    }
    case 'swipe': {
      out.push(perf(T, f, 'lonely', 100, [[f < 1240 ? 'Idle_Talking_Loop' : 'Interact', t * (f < 1240 ? 1 : 1.8), 1]], { pos: [-0.1, Y, 0.3], view: 30, expr: f < 1240 ? 'grin' : f < 1290 ? 'laugh' : 'smile', tintC: tint, look: 0.4 }));
      [['miner1', -5.2, 1], ['cowhand', 4.6, 1.4], ['lady', 2.2, 2.2], ['lady2', -3.0, 2.8]].forEach(([who, x, z], i) => out.push(perf(T, f, who, 101 + i, [['Dance_Loop', t + i * 0.5, 1]], { pos: [x, Y, z], view: 40, mirror: x > 0, expr: 'laugh', tintC: tint })));
      break;
    }
  }
  return out;
};

// ---------- 2D effects (newspaper, letters, photos, hearts) ----------
const paper = (p, o = {}) => {
  const g = p.g, w = 380, h = 520, x0 = 110, y0 = 200;
  p.poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], '#f1e7cc', 7);
  g.fillStyle = '#2a2420'; g.textAlign = 'center'; g.font = 'bold 40px serif'; g.fillText(o.title || 'THE FRONTIER GAZETTE', x0 + w / 2, y0 + 56, w - 30);
  p.stroke([[x0 + 16, y0 + 74], [x0 + w - 16, y0 + 74]], 4, '#2a2420');
  g.font = 'bold 34px serif'; g.fillText(o.head || 'WANTED: A WIFE', x0 + w / 2, y0 + 128, w - 30);
  g.font = '22px serif'; g.fillStyle = '#4a4036';
  const lines = o.lines || ['Honest man, 28, owns', 'land, a cow and a cabin.', 'Seeks kind lady to', 'write and marry.'];
  lines.forEach((l, i) => g.fillText(l, x0 + w / 2, y0 + 176 + i * 30, w - 40));
  for (let c = 0; c < 2; c++) for (let r = 0; r < 7; r++) p.stroke([[x0 + 22 + c * 180, y0 + 340 + r * 24], [x0 + 22 + c * 180 + 150 - ((r * 37) % 50), y0 + 340 + r * 24]], 5, '#7a6e60');
};
const heart = (p, col = '#e8456e', s = 1) => { const g = p.g; g.save(); g.translate(300, 500); g.scale(s, s); g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(-150, -20, -70, -120, 0, -40); g.bezierCurveTo(70, -120, 150, -20, 0, 90); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a1f34'; g.stroke(); g.restore(); };
const envelope = (p, ang = 0) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(ang); p.poly([[-130, -85], [130, -85], [130, 85], [-130, 85]], '#fff6e0', 8); g.beginPath(); g.moveTo(-130, -85); g.lineTo(0, 10); g.lineTo(130, -85); g.lineWidth = 8; g.strokeStyle = '#3a1f34'; g.stroke(); heart(p, '#e8456e', 0); g.fillStyle = '#d6405f'; g.beginPath(); g.arc(0, 8, 20, 0, 7); g.fill(); g.restore(); };
const photo = (p) => { const g = p.g; p.poly([[130, 220], [470, 220], [470, 640], [130, 640]], '#fff6e0', 9); p.poly([[160, 250], [440, 250], [440, 560], [160, 560]], '#a9c8e8', 4); p.ell(300, 410, 62, 76, '#f5c9a0', 5); p.ell(300, 350, 76, 46, '#6b3b22', 4); g.fillStyle = '#3a1f34'; g.beginPath(); g.arc(278, 410, 6, 0, 7); g.arc(322, 410, 6, 0, 7); g.fill(); g.beginPath(); g.arc(300, 436, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 5; g.strokeStyle = '#3a1f34'; g.stroke(); p.poly([[200, 560], [400, 560], [380, 520], [220, 520]], '#c25a7a', 4); };
const mark = (p, ok) => { const g = p.g; g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = '#3a1f34'; g.beginPath(); if (ok) { g.moveTo(190, 500); g.lineTo(280, 600); g.lineTo(430, 380); } else { g.moveTo(200, 380); g.lineTo(400, 620); g.moveTo(400, 380); g.lineTo(200, 620); } g.stroke(); g.lineWidth = 20; g.strokeStyle = ok ? '#39c06e' : '#e04a4a'; g.stroke(); };
const bubble = (p) => { p.ell(300, 470, 230, 190, '#fffaf0', 8); p.ell(150, 640, 24, 20, '#fffaf0', 6); p.ell(100, 700, 14, 12, '#fffaf0', 5); heart(p, '#e8456e', 0.9); };

const C = (cy, s) => cy - 1.125 * s;     // base y so that a card whose artwork is centred at design y=500 shows centred at height cy
const B = (cy, s) => cy - 1.69 * s;      // same for fxBurst (centre at design 250,250)
const ST = (cy, s) => cy - 2.0 * s;      // stars sit near the top of their card
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], pop = (a, d = 12) => Mo.back(clamp((f - a) / d), 2), sc = (a, d, s) => Math.max(0.001, pop(a, d) * s);
  // hook: the advert drops in at "NEWSPAPER"
  if (S.id === 'cabin' && f >= 118) { const s = sc(118, 14, 0.72); out.push(FX('ad1', (p) => paper(p), [CAB[0] + 0.55, C(Y + 2.0 + Math.sin(f * 0.07) * 0.03, s), CAB[1] + 1.4], s)); }
  if (S.id === 'cabin' && f >= 120 && f < 138) { const u = q((f - 120) / 18, 2); out.push(FX('b1' + u, (p) => T.fxBurst(p, u, '#fff3b0', 10, 40, 230), [CAB[0] + 0.55, B(Y + 2.0, 0.9), CAB[1] + 1.5], 0.9)); }
  if (S.id === 'cabin' && f >= 160) { const u = q((((f - 160) / 40) % 1), 2); out.push(FX('sw' + u, (p) => T.fxStars(p, u), [CAB[0] + 0.4, ST(Y + 3.0, 0.5), CAB[1] + 0.8], 0.5)); }
  // trail: gold glints
  if (S.id === 'trail' && f >= 400 && f < 448) { const u = q(((f - 400) / 16) % 1, 2); out.push(FX('gs' + u, (p) => T.fxStars(p, u), [-7.2, ST(Y + 1.6, 0.55), -30.6], 0.55)); }
  // ratio: HUGE burst
  if (S.id === 'ratio' && f >= 497 && f < 520) { const u = q((f - 497) / 23, 2); out.push(FX('hb' + u, (p) => T.fxBurst(p, u, '#ffd84a', 12, 50, 300), [0, B(Y + 2.6, 2.2), -1.0], 2.2)); }
  // reject: heart offered, then a red cross
  if (S.id === 'reject' && f >= 640 && f < 690) { const s = sc(640, 14, 0.5); out.push(FX('bq', (p) => heart(p, '#ff6f95', 0.85), [-0.8, C(Y + 2.5, s), 0.9], s)); }
  if (S.id === 'reject' && f >= 690 && f < 715) { const s = sc(690, 8, 0.6); out.push(FX('nope', (p) => mark(p, false), [0.4, C(Y + 2.8, s), 1.2], s)); }
  // press: newspaper pops at "adverts"
  if (S.id === 'press' && f >= 749) { const s = sc(749, 16, 0.78); out.push(FX('np', (p) => paper(p, { head: 'MARRIAGE ADVERTS', lines: ['Lonely rancher seeks', 'a wife. Letters welcome.', 'Miner, 30, kind heart,', 'good claim. Reply here.'] }), [OFF[0] + 0.5, C(Y + 3.2 + Math.sin(f * 0.08) * 0.05, s), OFF[1] + 1.4], s)); }
  // write: sparkle on "describe themselves", thought bubble on "kind of wife"
  if (S.id === 'write' && f >= 926) { const s = sc(926, 14, 0.62); out.push(FX('wb', (p) => bubble(p), [CAB[0] + 1.5, C(Y + 3.1, s), CAB[1] + 0.2], s)); }
  if (S.id === 'write' && f >= 820 && f < 868) { const u = q(((f - 820) / 24) % 1, 2); out.push(FX('ws' + u, (p) => T.fxStars(p, u), [CAB[0] + 0.5, ST(Y + 3.0, 0.5), CAB[1] + 0.6], 0.5)); }
  // reply: letters fly out of the window, then a photograph
  if (S.id === 'reply') for (let i = 0; i < 5; i++) { const f0 = 996 + i * 9; if (f >= f0 && f < f0 + 34) { const u = (f - f0) / 34, a = lerpPos([PAR[0] + 0.5, Y + 2.2, PAR[1] + 1.0], [PAR[0] + 2.6, Y + 4.4, PAR[1] - 2.6], Mo.smooth(u)); out.push(FX('le' + i + q(u, 2), (p) => envelope(p, -0.5 + u * 1.2), [a[0], C(a[1], 0.45), a[2]], 0.45)); } }
  if (S.id === 'reply' && f >= 1030) { const s = sc(1030, 14, 0.55); out.push(FX('ph', (p) => photo(p), [PAR[0] + 0.62, C(Y + 1.7, s), PAR[1] + 1.1], s)); }
  if (S.id === 'mail') {
    const mx = lerp(-32, 18, Mo.smooth(clamp((f - 1056) / 38)));
    for (let i = 0; i < 4; i++) { const f0 = 1058 + i * 8; if (f >= f0 && f < f0 + 30) { const u = (f - f0) / 30; out.push(FX('ml' + i + q(u, 2), (p) => envelope(p, 0.3 - u * 1.6), [mx - 3.0 - u * 6, C(Y + 3.0 + Math.sin(u * 6) * 0.5, 0.6), 0.5], 0.6)); } }
    if (f >= 1070) { const s = sc(1070, 10, 0.7); out.push(FX('mp', (p) => photo(p), [mx + 0.3, C(Y + 4.0, s), 0.8], s)); }
  }
  // wedding: stars / hearts
  if (S.id === 'wed' && f >= 1140) { const u = q(((f - 1140) / 40) % 1, 2); out.push(FX('wh' + u, (p) => T.fxStars(p, u), [0, ST(Y + 3.4, 0.8), -0.4], 0.8)); }
  if (S.id === 'wed' && f >= 1160) { const s = sc(1160, 14, 0.6); out.push(FX('wlh', (p) => heart(p, '#e8456e', 0.9), [0, C(Y + 3.4, s), 0.4], s)); }
  // swipe: giant newspaper + checks/crosses, final heart burst
  if (S.id === 'swipe') {
    const sw = f >= 1240 && f < 1286 ? Math.sin((f - 1240) / 46 * Math.PI * 3) * 0.3 : 0, s = sc(1186, 16, 1.1), px = 1.0 + sw;
    out.push(FX('gn', (p) => paper(p, { head: 'WANTED: A WIFE', lines: ['Honest farmer, 29', 'Loves dogs and sunsets', 'Reply to Box 12', 'Photographs welcome'] }), [px, C(Y + 2.0, s), 0.9], s));
    if (f >= 1246 && f < 1296) { const k = Math.floor((f - 1246) / 10) % 2, ms = Math.max(0.001, Mo.back(clamp(((f - 1246) % 10) / 4), 2) * 0.55); out.push(FX('mk' + k + q(ms, 1), (p) => mark(p, k === 0), [px, C(Y + 2.0, ms), 1.2], ms)); }
    if (f >= 1294) { const u = q((f - 1294) / 9, 2), hs = Math.max(0.001, Mo.back(clamp((f - 1294) / 8), 2) * 1.2); out.push(FX('fb' + u, (p) => T.fxBurst(p, u, '#ff9fc0', 14, 40, 340), [0.6, B(Y + 3.0, 2.4), 1.4], 2.4)); out.push(FX('fh', (p) => heart(p, '#e8456e', 1), [0.6, C(Y + 3.0, hs), 1.5], hs)); }
  }
  return out;
};
