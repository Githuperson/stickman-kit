// Interior set helper for story.js buildWorld(E):  import { buildRoom } from './room.js' (copy next to story.js), then in buildWorld: await buildRoom(E)
// Poly Haven props are real-world metres; cards are 2.25 m, so scale props by ~1.3 (S below). Toon + ink are applied by env.place.
export async function buildRoom(E, { w = 14, d = 9, h = 5, wall = '#e9d9b8', floor = '#a9794b', S = 1.3 } = {}) {
  const { THREE, scene, env, toon } = E, placed = env.placed;
  const box = (bw, bh, bd, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), toon({ color: c })); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); placed.push(m); return m; };
  box(w, 0.2, d, floor, 0, -0.1, 0); box(w, h, 0.3, wall, 0, h / 2, -d / 2); box(0.3, h, d, wall, -w / 2, h / 2, 0); box(0.3, h, d, wall, w / 2, h / 2, 0);
  const put = async (k, x, y, z, ry = 0, s = S) => { await env.load(k, `./lib/env/ph/${k}/${k}.glb`); return env.place(k, { x, y, z, ry, s }); };
  await put('dining_table', 0, 0, -1); await put('dining_chair_02', -1.6, 0, -1, 1.57); await put('dining_chair_02', 1.6, 0, -1, -1.57);
  await put('tea_set_01', 0, 1.0, -1); await put('Chandelier_01', 0, h, -1); await put('fancy_picture_frame_01', -2, 3.2, -d / 2 + 0.2);
  await put('GothicBed_01', -w / 2 + 2.4, 0, -d / 2 + 2); await put('ClassicNightstand_01', -w / 2 + 4.3, 0, -d / 2 + 0.6);
  await put('wooden_bookshelf_worn', w / 2 - 2.4, 0, -d / 2 + 0.7); await put('vintage_grandfather_clock_01', w / 2 - 0.8, 0, -2, -1.57);
  await put('stone_fire_pit', w / 2 - 2.5, 0, 2.5); await put('Rockingchair_01', -w / 2 + 2, 0, 2, 0.8); await put('Barrel_01', -w / 2 + 1, 0, d / 2 - 1);
}
// Other props in lib/env/ph: ArmChair_01 Sofa_01 WoodenChair_01 WoodenTable_02 Shelf_01 painted_wooden_cabinet old_bed_frame ornate_mirror_01 Lantern_01
// alarm_clock_01 mantel_clock_01 desk_lamp_arm_01 book_encyclopedia_set_01 jug_01 wooden_bowl_01 ceramic_vase_01 barrel_stove scandinavian_masonry_heater
// planter_box_01 large_castle_door large_iron_gate boulder_01 rock_07 street_rat Barrel_02.
