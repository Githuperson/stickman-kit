// Framing linter: finds cards/effects that are off-screen, mostly cut off or too close to the lens, and cameras inside a placed model.
// usage: node framecheck.mjs [step=10]      (checks every shot's first / middle / last frame plus every <step> frames; prints a grouped report)
//   exit code 1 when problems were found.  Run it BEFORE the stills sheet; it catches most of what the sheet would show.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const step = +(process.argv[2] || 10), root = process.env.WEB || path.resolve('web');
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.gltf': 'model/gltf+json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html?draft=1`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const res = await pg.evaluate((step) => {
  const frames = new Set(); for (const s of window.SHOTS) { frames.add(s.a); frames.add(Math.floor((s.a + s.b) / 2)); frames.add(s.b); for (let f = s.a; f <= s.b; f += step) frames.add(f); }
  const out = []; for (const f of [...frames].sort((a, b) => a - b)) { window.renderFrame(f); out.push(...window.frameReport(f)); } return out;
}, step);
// group identical (shot, kind, who) into frame ranges
const g = new Map(); for (const i of res) { const k = `${i.shot} | ${i.kind} | ${i.who}${i.visible ? ' (' + i.visible + ')' : ''}${i.dist ? ' d=' + i.dist + 'm' : ''}`; (g.get(k) || g.set(k, []).get(k)).push(i.f); }
for (const [k, fs_] of g) console.log(`${k}  frames ${fs_[0]}-${fs_[fs_.length - 1]} (${fs_.length} checks)`);
console.log(g.size ? `\n${g.size} problem group(s). offscreen = nothing of it in frame; mostly-cut = <3 of 5 body points visible; too-close = under 1.6 m from the lens; camera-inside-model = lens inside a placed model's box.` : 'framecheck: no problems found');
await b.close(); srv.close(); process.exit(g.size ? 1 : 0);
