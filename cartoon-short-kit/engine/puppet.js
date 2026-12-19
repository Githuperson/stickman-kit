// Puppet: drives the flat 2D cards (romanFront) with the 3D mocap clips (Quaternius Universal Animation Library, CC0).
// A hidden 3D skeleton plays the clip; each frame we read bone positions, project them onto the screen plane
// (view angle `view`: 0 = facing camera, 90 = pure profile) and convert them to bone DIRECTIONS for the card's
// 3-point limbs. Direction-only retargeting keeps the cartoon proportions (short arms, stick legs).
//   await Puppet.init();  const o = Puppet.opts([['Walk_Loop', t, 1]], { view: 70 });  T.romanFront(p, 'civA', { ...o, expr: 'smile' })
import * as THREE from 'three';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';

const q = (x, n = 3) => Math.round(x * 10 ** n) / 10 ** n;
const v3 = () => new THREE.Vector3();
export const Puppet = {
  ready: false, clips: [],
  async init({ gltf = './lib/chars/Superhero_Male_FullBody.glb', clips = ['./lib/ual_ue_clips.json', './lib/ual2_clips.json'] } = {}) {
    const g = await new GLTFLoader().loadAsync(gltf);
    this.root = g.scene; this.mixer = new THREE.AnimationMixer(this.root); this.actions = {};
    for (const url of [].concat(clips)) for (const c of (await (await fetch(url)).json()).map((c) => THREE.AnimationClip.parse(c))) { this.actions[c.name] = this.mixer.clipAction(c); this.clips.push(c.name); }
    const B = (n) => this.root.getObjectByName(n);
    this.b = {}; for (const s of ['l', 'r']) this.b[s] = { ua: B('upperarm_' + s), la: B('lowerarm_' + s), h: B('hand_' + s), th: B('thigh_' + s), ca: B('calf_' + s), ft: B('foot_' + s) };
    this.pelvis = B('pelvis'); this.neck = B('neck_01'); this.head = B('Head');
    this.ready = true;
    const r = this.sample([['Idle_Loop', 0, 1]], { view: 0 });  // rest reference
    this.restY = this._pelY; this.legLen = this._legLen;
  },
  _apply(blend) {
    for (const a of Object.values(this.actions)) { a.enabled = false; a.setEffectiveWeight(0); }
    const tot = blend.reduce((u, b) => u + b[2], 0) || 1;
    for (const [n, t, w] of blend) { const a = this.actions[n]; if (!a) continue; a.enabled = true; a.play(); a.paused = true; a.time = ((t % a.getClip().duration) + a.getClip().duration) % a.getClip().duration; a.setEffectiveWeight(w / tot); }
    this.mixer.update(0); this.root.updateMatrixWorld(true);
  },
  /** raw projected pose (unit directions + foreshortening ratios) */
  sample(blend, { view = 65 } = {}) {
    this._apply(blend);
    const a = view * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), P = (o) => o.getWorldPosition(v3());
    const sc = (p) => [p.x * ca + p.z * sa, -p.y];                          // screen x (right), y (down)
    const dir = (p0, p1) => { const d = p1.clone().sub(p0), l3 = d.length() || 1, s = sc(d), l2 = Math.hypot(s[0], s[1]); return l2 < 1e-3 ? { u: [0, 1], r: 0.35 } : { u: [s[0] / l2, s[1] / l2], r: Math.max(0.35, l2 / l3) }; };
    const out = {};
    // card side -1 (screen left) <- character's RIGHT limbs when facing the camera
    for (const [side, s] of [['L', 'r'], ['R', 'l']]) {
      const b = this.b[s], ua = P(b.ua), la = P(b.la), h = P(b.h), th = P(b.th), ca_ = P(b.ca), ft = P(b.ft);
      out['arm' + side] = [dir(ua, la), dir(la, h)]; out['leg' + side] = [dir(th, ca_), dir(ca_, ft)];
      if (side === 'L') this._legLen = th.y - ft.y;
    }
    const pel = P(this.pelvis), nk = P(this.neck), hd = P(this.head); this._pelY = pel.y;
    const lean = (a0, a1) => { const d = a1.clone().sub(a0), s = sc(d); return Math.atan2(s[0], -s[1]) * 180 / Math.PI; };
    out.lean = lean(pel, nk); out.headLean = lean(nk, hd) - out.lean;
    out.drop = this.restY === undefined ? 0 : (this.restY - pel.y) / this.legLen;   // fraction of leg length the pelvis sank (<0 = rose)
    return out;
  },
  /** romanFront opts fragment: { rig, tilt, headTilt, bob } (numbers rounded so the card key only changes on visible change) */
  opts(blend, { view = 65, mirror = false, amount = 0.7, maxTilt = 38 } = {}) {
    const s = this.sample(blend, { view }), L = mirror ? 'R' : 'L', R = mirror ? 'L' : 'R';
    const pack = (l) => l.map((d) => [q(mirror ? -d.u[0] : d.u[0]), q(d.u[1]), q(d.r, 2)]);
    return { rig: { aL: pack(s['arm' + L]), aR: pack(s['arm' + R]), lL: pack(s['leg' + L]), lR: pack(s['leg' + R]) },
      tilt: q(Math.max(-maxTilt, Math.min(maxTilt, (mirror ? -s.lean : s.lean) * amount)), 1), headTilt: q((mirror ? -s.headLean : s.headLean) * amount, 1), bob: q(-s.drop * 1.5, 3) };
  },
};
