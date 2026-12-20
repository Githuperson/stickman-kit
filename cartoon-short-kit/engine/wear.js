// Wardrobe layer: transparent PNG garments (made by tools/wardrobe/gen.mjs, stored in lib/wear/) drawn onto a card.
//   await wearLoad(['uniform_red','cap_officer_blue'])     // in story.js buildWorld(E) (or wearLoad('all'))
//   OUTFITS.me = { ..., wear: { torso:'uniform_red', hat:'cap_officer_blue', face:['glasses_round'], over:'scarf_red', back:'cloak_red', robe:'robe_blue', sleeve:'#c93a38', pants:'#2c2f3a' } }
// slots: back (behind body) | torso | robe (floor length, hides legs) | over (apron, scarf, sash) | hat | face (glasses, headset, headband)
export const WEAR = { idx: null, img: {}, base: './lib/wear/' };
export const wearLoad = async (names, base = './lib/wear/') => {
  WEAR.base = base;
  if (!WEAR.idx) WEAR.idx = (await (await fetch(base + 'index.json')).json());
  const list = names === 'all' ? Object.keys(WEAR.idx) : [].concat(names);
  await Promise.all(list.filter((n) => WEAR.idx[n] && !WEAR.img[n]).map((n) => new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { WEAR.img[n] = im; res(); }; im.onerror = () => rej(new Error('wear: cannot load ' + n)); im.src = base + WEAR.idx[n].file;
  })));
};
/** draw garment `name` anchored at (x, y) with reference width `refW` (torso width for body slots, head width for hats/faces); follows the pen rotation */
export const wearDraw = (p, name, x, y, refW) => {
  const m = WEAR.idx && WEAR.idx[name], im = WEAR.img[name]; if (!m || !im) return;
  const g = p.g, s = refW / m.rw, [X, Y] = p.P(x, y);
  g.save(); g.translate(X, Y); if (p.rot) g.rotate(p.rot[0]); g.scale(s, s); g.drawImage(im, -m.ax, -m.ay); g.restore();
};
export const wearList = (w, slot) => (w && w[slot] ? [].concat(w[slot]) : []);
