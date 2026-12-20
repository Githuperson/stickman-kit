// Dress-up sheet: draws characters wearing wardrobe garments on a 2D canvas (no WebGL) -> JPG.  Needs a project made by tools/setup.sh.
//   node tools/wardrobe/sheet.mjs <project_dir> <out.jpg> [outfits.json]      outfits.json: [{ "label": "court", "skin": "#f5c9a0", "tunic": "#2f4a8a", "wear": { "robe": "robe_blue", "hat": "crown_beads" } }, ...]
import fs from 'fs'; import path from 'path'; import http from 'http'; import { createRequire } from 'module';
const { chromium } = createRequire(path.resolve('x.js'))('playwright');
const [,, proj, outJpg, spec] = process.argv; const root = path.resolve(proj, 'web');
const DEF = [
 { label: 'crew red', tunic: '#c93a38', wear: { torso: 'uniform_red', hat: 'cap_officer_blue' } },
 { label: 'crew yellow', tunic: '#f2c230', wear: { torso: 'uniform_yellow', face: 'headset_black' } },
 { label: 'crew purple', tunic: '#7b4fc4', wear: { torso: 'uniform_purple', hat: 'cap_brown_gold' } },
 { label: 'lab coat', tunic: '#f6f4ef', wear: { torso: 'labcoat_white', face: 'glasses_round' } },
 { label: 'emperor', tunic: '#1f1a2a', wear: { robe: 'robe_emperor', hat: 'crown_beads', face: 'glasses_round' } },
 { label: 'court blue', tunic: '#2f4a8a', wear: { robe: 'robe_blue', hat: 'official_cap' } },
 { label: 'scholar', tunic: '#3f7a52', wear: { robe: 'robe_green', hat: 'topknot_pin', face: 'headband_gold' } },
 { label: 'guard', tunic: '#aeb6bf', wear: { torso: 'armor_scale', hat: 'helmet_plume_red' } },
 { label: 'villager', tunic: '#8a5d3b', wear: { torso: 'tunic_brown', over: 'apron_cream', hat: 'hat_straw' } },
 { label: 'traveller', tunic: '#4f7fb8', wear: { torso: 'tunic_blue', back: 'cloak_red', hat: 'hood_brown', over: 'scarf_green' } },
 { label: 'kid', tunic: '#f08a2c', wear: { torso: 'jacket_orange', hat: 'cap_kid_red' } },
 { label: 'lady', tunic: '#c25a7a', wear: { robe: 'dress_pink', hat: 'hat_beanie_blue' } },
];
const items = spec ? JSON.parse(fs.readFileSync(spec, 'utf8')) : DEF;
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } const e = path.extname(f); s.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' }[e] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
fs.writeFileSync(path.join(root, '_sheet.html'), '<body></body><script type="module">import * as T from "./toon.js"; window.T=T; window.ready=1;</script>');
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 800, height: 600 } }); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('PAGE', m.text()); });
await pg.goto(`http://localhost:${srv.address().port}/_sheet.html`); await pg.waitForFunction(() => window.ready);
const dataUrl = await pg.evaluate(async (items) => {
  const T = window.T; await T.wearLoad('all'); const cols = 6, cw = 300, ch = 500, rows = Math.ceil(items.length / cols);
  const c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch + 0; const g = c.getContext('2d'); g.fillStyle = '#c9d3e3'; g.fillRect(0, 0, c.width, c.height);
  items.forEach((it, i) => { g.save(); g.translate((i % cols) * cw, Math.floor(i / cols) * ch); g.scale(cw / 600, ch / 1000); const p = new T.Pen(g);
    T.romanFront(p, { tunic: it.tunic || '#4f7fb8', skin: it.skin || T.SKIN, hair: it.hair, stout: it.stout, wear: it.wear }, { expr: it.expr || 'neutral', seed: it.seed || 3, tilt: it.tilt || 0 });
    g.restore(); g.fillStyle = '#241726'; g.font = '600 20px sans-serif'; g.textAlign = 'center'; g.fillText(it.label || '', (i % cols) * cw + cw / 2, Math.floor(i / cols) * ch + ch - 8); });
  return c.toDataURL('image/jpeg', 0.92); }, items);
fs.writeFileSync(outJpg, Buffer.from(dataUrl.split(',')[1], 'base64')); fs.rmSync(path.join(root, '_sheet.html')); await b.close(); srv.close(); console.log('wrote', outJpg);
