// Is the person each shot is about actually visible? Projects every head through the shot's camera at the start,
// middle and end of the shot and reports heads that are off screen, hidden behind the caption, or tiny.
//   npx tsx scripts/frame-check.ts projects/<name>
// (The idea comes from town-story-engine's shot checker.)
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { evalCamera } from "../src/engine/camera/eval";

const dir = process.argv[2];
if (!dir) { console.error("usage: npx tsx scripts/frame-check.ts projects/<name>"); process.exit(1); }
const { shots: file } = JSON.parse(fs.readFileSync(path.join(dir, "final.json"), "utf8"));
const aspect = file.width / file.height;
let bad = 0, start = 0;
for (const s of file.shots) {
  const cam = new THREE.PerspectiveCamera(s.camera.fov ?? 47, aspect, 0.3, 30000);
  const problems = new Set<string>();
  let anyGood = !s.actors.length;
  for (const u of [0.05, 0.5, 0.95]) {
    const f = Math.round(u * (s.frames - 1));
    evalCamera(cam, s.camera, f);
    for (const a of s.actors) {
      let [x, z] = a.pos;
      if (a.path) { const p = a.path, q = p[p.length - 1], k = Math.min(1, Math.max(0, (f - p[0].f) / Math.max(1, q.f - p[0].f))); x = p[0].pos[0] + (q.pos[0] - p[0].pos[0]) * k; z = p[0].pos[1] + (q.pos[1] - p[0].pos[1]) * k; }
      const sc = a.scale ?? 1, y = (a.y ?? 0) + 4.6 * sc;
      const head = new THREE.Vector3(x, y, z).project(cam), top = new THREE.Vector3(x, y + 0.6 * sc, z).project(cam);
      if (head.z > 1) continue;
      const sx = (head.x + 1) / 2, sy = (1 - head.y) / 2, size = Math.abs(top.y - head.y);   // fraction of frame height
      if (sx < 0.05 || sx > 0.95 || sy < 0.04 || sy > 0.97) continue;
      if (sy > 0.66 && sy < 0.76 && size > 0.02) problems.add(`${a.character}: face behind the caption`);
      else if (size < 0.012) problems.add(`${a.character}: very small in frame`);
      else anyGood = true;
    }
  }
  if (!anyGood) { bad++; console.log(`${s.id} (at ${(start / file.fps).toFixed(2)} s): no readable face. ${[...problems].join("; ") || "every head is off screen"}`); }
  start += s.frames;
}
console.log(bad ? `${bad} of ${file.shots.length} shots need a look (a deliberate insert or aerial is fine)` : `all ${file.shots.length} shots show a readable face`);
