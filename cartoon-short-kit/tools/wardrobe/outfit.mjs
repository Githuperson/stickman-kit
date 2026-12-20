// Dress any character from a plain-text description (or from colours sampled off a reference video).
//   node tools/wardrobe/outfit.mjs <name> "<description>" [--out lib/wear] [--ref frame.jpg|video.mp4]
//   node tools/wardrobe/outfit.mjs captain "dark blue uniform with gold star patch, black peaked cap with gold crest, round glasses, red scarf"
// It writes the garment PNGs (via gen.mjs) and prints the `wear: {...}` line to paste into the character's outfit.
// --ref samples the dominant colours of a reference image/video frame, used for any garment where the text names no colour.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawnSync } from 'child_process';
const here = path.dirname(new URL(import.meta.url).pathname), kit = path.resolve(here, '../..');
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const out = path.resolve(opt('--out') || path.join(kit, 'lib/wear')), ref = opt('--ref'); const [name, ...rest] = args; const text = rest.join(' ').toLowerCase();
if (!name || !text) { console.log('usage: node tools/wardrobe/outfit.mjs <name> "<description>" [--out dir] [--ref image|video]'); process.exit(1); }
const COL = { red: '#c93a38', crimson: '#a8282e', maroon: '#6e2430', orange: '#f08a2c', yellow: '#f2c230', gold: '#d9a845', golden: '#d9a845', cream: '#f1ead8', white: '#f6f4ef', ivory: '#efe9dc', green: '#3f9a5a', olive: '#6d7a3a', teal: '#2f7f86', cyan: '#3aa7c9', blue: '#3b6fc4', navy: '#243258', purple: '#7b4fc4', violet: '#7b4fc4', plum: '#7b2d4e', pink: '#c25a7a', brown: '#8a5d3b', tan: '#c9a06a', beige: '#d8c9a6', grey: '#8a8f9c', gray: '#8a8f9c', silver: '#c9cfd6', steel: '#aeb6bf', black: '#2a2630', bronze: '#b98a4a' };
const MOD = { dark: [0.62, 0.62, 0.7], deep: [0.7, 0.7, 0.76], light: [1.25, 1.2, 1.2], pale: [1.3, 1.25, 1.25], bright: [1.1, 1.05, 1.05] };
const KIND = [ // [regex, kind]  (first match wins, most specific first)
  [/lab ?coat|doctor|scientist coat/, 'labcoat'], [/peaked cap|officer cap|captain'?s? cap|police cap|pilot cap/, 'officer_cap'], [/crown|mianguan|imperial hat/, 'crown_beads'], [/top ?knot|hair ?bun|bun and pin/, 'topknot'], [/official'?s? cap|court cap|scholar cap/, 'official_cap'],
  [/helmet|galea/, 'helmet'], [/straw hat|sun hat|wide.?brim/, 'straw'], [/top hat/, 'tophat'], [/beanie|wool hat|knit hat/, 'beanie'], [/hood\b(?!ie)/, 'hood'], [/\bcap\b|baseball|ball cap/, 'cap'],
  [/glasses|spectacles/, 'glasses'], [/headset|earpiece|comms/, 'headset'], [/headband|hairband/, 'headband'], [/eye ?patch/, 'eyepatch'],
  [/armou?r|chain ?mail|scale mail|breastplate/, 'armor'], [/hoodie|sweatshirt/, 'hoodie'], [/\bsuit\b|blazer|business/, 'suit'], [/uniform|jumpsuit|flight ?suit|coveralls?|space ?suit|scrubs/, 'uniform'],
  [/robe|kimono|hanfu|gown|kaftan|cassock/, 'robe'], [/dress|skirt/, 'dress'], [/apron/, 'apron'], [/scarf|muffler/, 'scarf'], [/sash|bandolier/, 'sash'], [/cloak|cape|mantle/, 'cloak'],
  [/jacket|bomber|windbreaker|coat|vest|gilet/, 'jacket'], [/tunic|shirt|tee|t-shirt|top\b|jersey|sweater|jumper|blouse/, 'tunic'] ];
const EMB = [[/star/, 'star'], [/cross|medic/, 'cross'], [/chevron|stripes? rank|rank/, 'chevron'], [/crest|badge|insignia|emblem|shield/, 'crest'], [/circle|round patch|dot|logo|patch/, 'circle'], [/bar\b/, 'bar']];
const SLOT = { labcoat: 'torso', uniform: 'torso', jacket: 'torso', suit: 'torso', hoodie: 'torso', armor: 'torso', tunic: 'torso', robe: 'robe', dress: 'robe', apron: 'over', scarf: 'over', sash: 'over', cloak: 'back', hat: 'hat', face: 'face' };
const slotOf = (k) => SLOT[k] || (['cap', 'officer_cap', 'crown_beads', 'topknot', 'official_cap', 'helmet', 'hood', 'straw', 'beanie', 'tophat'].includes(k) ? 'hat' : 'face');
const colorsIn = (s) => { const r = []; const re = new RegExp('(?:(dark|deep|light|pale|bright)\\s+)?\\b(' + Object.keys(COL).join('|') + ')\\b', 'g'); let m; while ((m = re.exec(s))) { let c = COL[m[2]]; if (m[1]) { const k = MOD[m[1]], n = parseInt(c.slice(1), 16); c = '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.min(255, Math.round(v * k[i])).toString(16).padStart(2, '0')).join(''); } r.push(c); } return r; };
// reference colours (optional): dominant colours of an image/video frame, via ffmpeg + Pillow
let refCols = [];
if (ref) { const tmp = path.join(os.tmpdir(), 'ref_' + process.pid + '.png'); spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', ref, '-frames:v', '1', '-vf', 'scale=96:-1', tmp]);
  const r = spawnSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB").quantize(colors=6).convert("RGB")\nc=im.getcolors(10000)\nc.sort(reverse=True)\nprint(" ".join("#%02x%02x%02x"%x[1] for x in c[:5]))', tmp], { encoding: 'utf8' });
  refCols = (r.stdout || '').trim().split(/\s+/).filter(Boolean); console.log('reference colours:', refCols.join(' ')); fs.rmSync(tmp, { force: true }); }
const items = [], wear = {}; let ri = 0;
for (const clause of text.split(/,|;|\band\b|\bwith a\b|\bwearing\b|\bplus\b/).map((s) => s.trim()).filter(Boolean)) {
  const hit = KIND.find(([re]) => re.test(clause)); if (!hit) { console.log('skip (no garment word):', clause); continue; }
  const kind = hit[1], cols = colorsIn(clause), emb = (EMB.find(([re]) => re.test(clause)) || [])[1], slot = slotOf(kind);
  const FD = { glasses: '#241726', eyepatch: '#241726', headset: '#2f3340' }, main = cols[0] || FD[kind] || refCols[ri++ % Math.max(1, refCols.length)] || '#4f7fb8', trim = cols[1];
  const it = { name: `${name}_${kind}`, kind, desc: clause, main }; if (trim) { it.trim = trim; it.accent = trim; } if (emb) it.emblem = emb;
  if (kind === 'helmet') { it.plume = cols[1] || '#d2372f'; delete it.trim; } if (kind === 'uniform' && !emb) it.emblem = 'circle';
  if (kind === 'labcoat') { it.main = cols[0] || '#f6f4ef'; }
  if (/pocket/.test(clause)) it.pocket = true; if (/belt/.test(clause) && kind === 'tunic') it.belt = trim || '#7a4a2a';
  items.push(it); wear[slot] = wear[slot] ? [].concat(wear[slot], it.name) : it.name; }
if (!items.length) { console.log('nothing recognised; try words like uniform, robe, cap, helmet, glasses, cloak (see lib/wear/CATALOG.md)'); process.exit(1); }
const specFile = path.join(os.tmpdir(), `outfit_${name}_${process.pid}.json`); fs.writeFileSync(specFile, JSON.stringify(items));
const g = spawnSync(process.execPath, [path.join(here, 'gen.mjs'), specFile, out], { stdio: 'inherit' }); fs.rmSync(specFile, { force: true }); if (g.status) process.exit(g.status);
const w = Object.fromEntries(Object.entries(wear).map(([k, v]) => [k, k === 'over' || k === 'face' || Array.isArray(v) ? [].concat(v) : v]));
console.log('\nspec entries:\n' + JSON.stringify(items, null, 1) + '\n\npaste into story.js:\n  await window.wearLoad(' + JSON.stringify(items.map((i) => i.name)) + ');\n  const ' + name + ' = { tunic: "' + (items.find((i) => slotOf(i.kind) === 'torso' || slotOf(i.kind) === 'robe') || items[0]).main + '", wear: ' + JSON.stringify(w) + ' };');
