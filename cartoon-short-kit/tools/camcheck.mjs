// Smooth-camera test on the story's own camera path, before any render:  node camcheck.mjs   (writes work/cam.json, then runs camcheck.py)
// Fails on shakes, sudden zooms, stop-go moves (more than one speed peak) and a camera that rests dead for more than 13 frames.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process';
const root = process.env.WEB || path.resolve('web');
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.gltf': 'model/gltf+json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html?draft=1`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const D = await pg.evaluate(() => window.camMotion());
fs.mkdirSync('work', { recursive: true }); fs.writeFileSync('work/cam.json', JSON.stringify(D));
await b.close(); srv.close();
const r = spawnSync('python3', [path.join(path.dirname(new URL(import.meta.url).pathname), 'camcheck.py'), 'work/cam.json', ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(r.status ?? 1);
