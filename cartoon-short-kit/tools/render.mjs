// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]
// env: WORKERS=N (default min(cpus,3); WORKERS=1 = serial) renders N interleaved shards in parallel processes (~2-3x faster; output matches serial except sub-pixel noise that a serial re-render has too)
//      RESUME=1 skips existing frames   DRAFT=1 renders 540x960 look-dev frames (never use for the final)   WEB=dir   HASH=#nd|#e debug views
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawn } from 'child_process';
const [,, outdir, spec, step = '1', qual = '0.96'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
let frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += +step) frames.push(f); } else frames.push(+part); }
const fname = (f) => path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
if (process.env.RESUME) frames = frames.filter((f) => !fs.existsSync(fname(f)));
const SHARD = process.env.SHARD; // "i/n" => child
const N = SHARD ? 1 : Math.max(1, Math.min(+process.env.WORKERS || Math.min(os.cpus().length, 3), 6, frames.length));

if (N > 1) { // ---- parent: interleaved shards so every worker sees the same mix of heavy/light shots
  const t0 = Date.now(); let fails = 0;
  await Promise.all(Array.from({ length: N }, (_, i) => new Promise((res) => {
    const mine = frames.filter((_, k) => k % N === i); if (!mine.length) return res();
    const c = spawn(process.execPath, [process.argv[1], outdir, mine.join(','), '1', qual], { env: { ...process.env, SHARD: `${i}/${N}`, RESUME: '' }, stdio: ['ignore', 'inherit', 'inherit'] });
    c.on('exit', (code) => { if (code) fails++; res(); });
  })));
  console.log(`all done: ${frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s (${((Date.now() - t0) / frames.length / 1000).toFixed(2)} s/frame effective, ${N} workers)`);
  process.exit(fails ? 1 : 0);
}
// ---- worker / single
const root = process.env.WEB || path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const DRAFT = !!process.env.DRAFT; // DRAFT=1 -> 540x960 look-dev frames, about 3-4x faster
const pg = await b.newPage({ viewport: DRAFT ? { width: 540, height: 960 } : { width: 1080, height: 1920 } });
pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('PAGE', t); }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${DRAFT ? '?draft=1' : ''}${process.env.HASH||""}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error'); process.exit(1); }
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const d = await pg.evaluate(([f, q]) => { if (window.location.hash==="#nd") window.DEBUG_ND=1; if (window.location.hash==="#e") window.DEBUG_E=1; window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }, [f, +qual]);
  fs.writeFileSync(fname(f), Buffer.from(d.split(',')[1], 'base64')); n++;
  if (!SHARD && n % 25 === 0) console.log(`progress ${n}/${frames.length}`);
}
if (!SHARD) console.log(`done ${frames.length} frames, ${((Date.now() - t0) / Math.max(1, frames.length) / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
