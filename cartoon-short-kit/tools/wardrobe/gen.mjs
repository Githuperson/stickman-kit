// Wardrobe generator: paints every garment in wardrobe.json (or your own spec) as a transparent PNG layer in the character ink style.
//   node tools/wardrobe/gen.mjs [spec.json] [outdir]      defaults: tools/wardrobe/wardrobe.json -> lib/wear
//   (spec entries: { "name", "kind", "main", "trim", "accent", "emblem", ... , "decal": {"file":"logo.png","x":-0.4,"y":0.35,"w":0.3} })
// Output: <outdir>/<name>.png + <outdir>/index.json (slot, anchor, reference width) read by engine/wear.js.
import fs from 'fs'; import path from 'path'; import http from 'http'; import os from 'os'; import module from 'node:module'; import { createRequire } from 'module';
const here = path.dirname(new URL(import.meta.url).pathname), kit = path.resolve(here, '../..');
const specFile = path.resolve(process.argv[2] || path.join(here, 'wardrobe.json')), out = path.resolve(process.argv[3] || path.join(kit, 'lib/wear'));
const { chromium } = createRequire(path.resolve('x.js'))('playwright');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wardrobe-'));
const base = module.stripTypeScriptTypes(fs.readFileSync(path.join(kit, 'vendor/toon.ts'), 'utf8'), { mode: 'transform' });
fs.writeFileSync(path.join(tmp, 'gen.js'), base + '\n' + fs.readFileSync(path.join(here, 'garments.js'), 'utf8') + `
const SLOT = (k) => Object.keys(KINDS).find((s) => KINDS[s][k]);
export const run = async (spec, decals) => {
  const res = [];
  for (const it of spec) {
    const slot = SLOT(it.kind); if (!slot) { res.push({ name: it.name, error: 'unknown kind ' + it.kind }); continue; }
    const F = frame(), head = slot === 'hat' || slot === 'face';
    const c = document.createElement('canvas'); c.width = F.W; c.height = head ? 1000 : F.Hh; const g = c.getContext('2d');
    const p = new Pen(g); p.ol = F.ow; KINDS[slot][it.kind](p, it, F);
    if (it.decal && decals[it.decal.file] && !head) { const im = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = decals[it.decal.file]; });
      const w = it.decal.w * 2 * F.a, h = w * im.height / im.width, x = F.cx + it.decal.x * F.a, y = F.chinY + it.decal.y * (F.hemY - F.chinY);
      const clip = slot === 'torso' ? F.torso() : null; g.save(); if (clip) { p.path(clip, true); g.clip(); } g.drawImage(im, x - w / 2, y - h / 2, w, h); g.restore(); }
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(c.width - 1, x1 + 4); y1 = Math.min(c.height - 1, y1 + 4);
    const K = 0.75; const o = document.createElement('canvas'); o.width = Math.round((x1 - x0 + 1) * K); o.height = Math.round((y1 - y0 + 1) * K); const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(c, -x0 * K, -y0 * K, c.width * K, c.height * K);
    res.push({ name: it.name, slot, kind: it.kind, w: o.width, h: o.height, ax: ((head ? F.hcx : F.cx) - x0) * K, ay: ((head ? F.hcy : F.chinY) - y0) * K, rw: (head ? 2 * F.H.a : 2 * F.a) * K, desc: it.desc || '', png: o.toDataURL('image/png') });
  }
  return res;
};`);
fs.writeFileSync(path.join(tmp, 'index.html'), '<script type="module">import {run} from "./gen.js"; window.run=run; window.ready=1;</script>');
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8')); const items = spec.items || spec;
const decals = {}; for (const it of items) if (it.decal && !decals[it.decal.file]) { const f = path.resolve(path.dirname(specFile), it.decal.file); decals[it.decal.file] = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'); }
const srv = http.createServer((q, s) => { const f = path.join(tmp, q.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('PAGE', m.text()); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready, null, { timeout: 30000 }).catch(async (e) => { console.log('tmp', tmp); throw e; });
const res = await pg.evaluate(([s, d]) => window.run(s, d), [items, decals]);
fs.mkdirSync(out, { recursive: true }); const index = {};
for (const r of res) { if (r.error) { console.log('skip', r.name, r.error); continue; } fs.writeFileSync(path.join(out, r.name + '.png'), Buffer.from(r.png.split(',')[1], 'base64')); const { png, name, ...m } = r; index[name] = { ...m, file: name + '.png' }; }
const idxFile = path.join(out, 'index.json'); const old = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {};
fs.writeFileSync(idxFile, JSON.stringify({ ...old, ...index }, null, 1)); console.log('wrote', Object.keys(index).length, 'garments ->', out);
// shrink: 96-colour palette PNGs (needs python3 + Pillow; skipped silently otherwise)
import { spawnSync } from 'child_process';
spawnSync('python3', ['-I', '-c', `import glob,sys\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+'/*.png'):\n    Image.open(f).convert('RGBA').quantize(colors=96,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,optimize=True)`, out]);
await b.close(); srv.close(); if(!process.env.KEEP) fs.rmSync(tmp, { recursive: true, force: true });
