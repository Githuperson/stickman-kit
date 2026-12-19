// OBJ+MTL -> GLB (flat material colours kept).  node tools/obj2glb/conv.mjs <folder with .obj/.mtl> <out folder>   (needs `playwright` resolvable from cwd)
import path from 'path'; import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(path.resolve('x.js'))('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), inDir = path.resolve(process.argv[2] || '.'), outDir = path.resolve(process.argv[3] || 'glb');
const three = path.join(here, '../../lib/three.module.js');
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const p = u === '/three.module.js' ? three : u.startsWith('/obj/') ? path.join(inDir, u.slice(5)) : path.join(here, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready, null, { timeout: 30000 });
fs.mkdirSync(outDir, { recursive: true });
const names = fs.readdirSync(inDir).filter((f) => f.endsWith('.obj')).map((f) => f.slice(0, -4)); let n = 0;
for (const nm of names) { try { const b64 = await pg.evaluate((x) => window.conv(x), nm); fs.writeFileSync(path.join(outDir, nm + '.glb'), Buffer.from(b64, 'base64')); n++; } catch (e) { console.log('fail', nm, e.message.slice(0, 80)); } }
console.log('converted', n, 'of', names.length); await b.close(); srv.close();
