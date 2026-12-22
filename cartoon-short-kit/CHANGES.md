# Changes to cartoon-short-kit
1. render.mjs: WORKERS=N parallel shards (default = CPU count). Byte-identical output; 1.46 -> 0.51 s/frame on 4 cores (~2.9x incl. startup). RESUME=1 still works. GL-stall console spam filtered.
2. main.js: glTF rig support (window.rigs: load / make / pose) with toon materials, skinned normal+depth pass (so ink outlines work on skinned meshes), deterministic per-frame clip sampling + clip blending + morph-target expressions. Hook: window.onFrame(f).
3. index.html: importmap for three; lib/loaders/GLTFLoader.js, lib/utils/*.js (three r160 examples, MIT); lib/robot.glb (RobotExpressive, CC0, Tomas Laulhe).
Measured (not adopted, quality trade): DOF taps 48->24 saves ~19%; MSAA/shadow-map size changes save <5%.
4. render.mjs default is now WORKERS=1 (parallel is opt-in; a glitch was reported with 4 workers, not reproduced in a 78-frame pixel comparison).
5. web/lib/ual_mannequin.glb: Quaternius Universal Animation Library (Standard), CC0 - 53-joint humanoid + 46 clips (Idle_Talking_Loop, Walk_Loop, Jog/Sprint, Sword_*, Dance_Loop, Sitting_*, Push_Loop, Death01, Hit_*, ...). License in web/lib/ual_LICENSE.txt. Test: tools_dev/rigtest2.mjs.
6. web/lib/chars/: Quaternius Universal Base Characters (Standard, CC0): Superhero_Male/Female_FullBody.gltf, textures downscaled to 1024 base-colour only. Hairstyles pack is in /home/user/rigs/ubc (not wired yet).
7. web/lib/ual_ue_clips.json: the 46 Universal Animation Library clips extracted from the Unreal FBX (UE bone names, root/Rig/end-bone/scale tracks and non-pelvis position tracks removed; 31 MB -> 4.5 MB). Usage: await rigs.loadClips('ual','./lib/ual_ue_clips.json'); await rigs.load('m','./lib/chars/Superhero_Male_FullBody.gltf'); h = rigs.make('m',{clips:['ual']}); rigs.pose(h,{x,y,z,yaw,blend:[['Walk_Loop',f/30,1]]}).
8. window.CAM_OVERRIDE for look-dev. Test scripts in tools_dev/.
9. 2D puppet driven by 3D mocap (web/puppet.js): Puppet.opts([[clip, tSec, weight]], {view, mirror, amount}) -> {rig, tilt, headTilt, bob} spread into romanFront opts. romanFront has a `rig` mode (arms/legs follow retargeted bone directions, cartoon proportions kept). Hidden skeleton = Quaternius male base char + UAL clips (CC0). main.js awaits Puppet.init() and exposes window.Puppet; window.ACTORS_OVERRIDE for look-dev. Demo: tools_dev/pupdemo.mjs -> out/puppet_demo.mp4.
   Story use:  const o = Puppet.opts([['Walk_Loop', f/30, 1]], {view: 70}); out.push(R(T,'civA',{...o, expr:'smile', seed:11}, pos))   (Puppet is window.Puppet inside story.js)
10. Static environment props: window.env.load(key,url) / env.place(key,{x,y,z,ry,s,tint}) / env.clear() in main.js (toon materials + ink). window.HIDE_WORLD hides the bridge world for look-dev. Starter set copied to web/lib/env/ (KayKit buildings + a few Kenney nature models). Full kits + catalog: /home/user/env_assets (CATALOG.md). Test: tools_dev/envtest.mjs.

11. lib/sfx/: Kenney Impact Sounds, RPG Audio and Hit/Pizzicato/Steel jingles (CC0, 2.9 MB, index.json). example/wishing-well/audio.py now layers these recordings (footsteps, creaks, wood/plank hits, bells, book, metal) with the synth stems; mix.py levels unchanged (-6.0 dB music, SFX peak -8.8 dB vs voice).

12. lib/env/ph/: 37 Poly Haven CC0 props at 1k geometry, 512 px diffuse only (22 MB). main.js exposes window.THREE/scene/toon for look-dev. example/interior/room.js. Photo-scan trees (pine/fir/jacaranda, 200-950 MB each) and the biggest ships/shrubs were dropped as too heavy for CPU rendering; use KayKit/Kenney trees.

13. Animals (lib/animals, window.rigs): story.js uses real skinned Cow (Idle/Eating), ShibaInu (Walk/Idle), Horse and Donkey instead of the primitive cow. Animals are authored ~4 units tall: scale 0.27-0.54.
14. lib/ual2_clips.json: 42 more mocap clips (Farm_*, Idle_Lantern_Loop, Walk_Carry_Loop, TreeChopping_Loop, Sword_Regular_*, Chest_Open, Yes...). Puppet.init loads both clip files; Puppet.opts has maxTilt (default 38 deg) so bends stay readable on the flat card.
15. New sets: env/hi (123 house-interior props), env/props (94), env/mv (176 village pieces), env/nat (63), env/city (54), index in lib/env/INDEX.md. env.place now keeps transparency and skips ink for cut-out/transparent materials (foliage, glass, decals).
16. tools/obj2glb: OBJ+MTL -> GLB converter (Kd kept as linear base colour) for packs that ship only OBJ/FBX.

## 17. Compression (v3.2)
All models are `.glb` (256px webp textures, quantized; Poly Haven simplified 0.4; nature/city/village/props use shared external webp textures), animals pruned to 7 clips, puppet skeleton is a 17 KB skeleton-only glb, mocap JSON rounded to 3 decimals, SFX are mono 24 kHz Opus 20 kbps, three.js and loaders minified. Kit: 118 MB -> ~45 MB on disk, 47 MB -> ~17 MB zipped. Fresh-setup renders match v3 within JPEG-level noise.

## 18. Wardrobe: clothes as images + a generator
- `tools/wardrobe/gen.mjs` paints garments as transparent PNG layers in the character ink style (same Pen, thick-thin ink ring, gradient shading) from a JSON spec; `tools/wardrobe/wardrobe.json` makes the 60 shipped garments (crew uniforms with patches, lab coat with lanyard badge, peaked caps, headset, floor-length court robes, bead-string crown, topknot caps, scale armour + plumed helmets, tunics, hoodies, suits, dresses, aprons, scarves, cloaks, hoods, hats, glasses, headbands). `kinds`: torso (tunic, uniform, labcoat, jacket, suit, hoodie, armor), robe (robe, dress), over (apron, scarf, sash), back (cloak), hat (cap, officer_cap, crown_beads, topknot, official_cap, helmet, hood, straw, beanie, tophat), face (glasses, headset, headband, eyepatch).
- Custom clothes: add `"decal": {"file":"logo.png","x":-0.4,"y":0.35,"w":0.3}` to any torso entry to print your own artwork on it (clipped to the body, positions relative to the torso), or write your own spec with other colours/emblems and run `node tools/wardrobe/gen.mjs my.json lib/wear`.
- `engine/wear.js` (`wearLoad`, `wearDraw`) + hooks in `roman.js`: `OUTFITS.x = { ..., wear: { torso, robe, over, back, hat, face, sleeve, pants } }`. Garments follow body tilt and head tilt, so they move with the mocap. Built-in cap / hair / skirt are skipped when a garment replaces them.
- `tools/wardrobe/sheet.mjs <project> out.jpg [outfits.json]` renders a dress-up sheet (`docs/wardrobe_dressup.jpg`). `setup.sh` now concatenates `toonbase.js + wear.js + roman.js` into `toon.js`.

## 19. Clothes for any video: `tools/wardrobe/outfit.mjs`
`node tools/wardrobe/outfit.mjs <name> "<plain-text outfit>" [--ref frame.jpg|video.mp4] [--out lib/wear]` turns a description into garments: it picks the garment kind from words (uniform, lab coat, robe, armour, cap, helmet, crown, glasses, headset, scarf, cloak, ...), colours from colour words (with dark/light), emblems from star / cross / chevron / crest / patch, then paints the PNGs and prints the `wear:` line for the outfit. `--ref` samples dominant colours from a reference frame for any garment whose colour is not named. Workflow for any video: grab frames of the reference (`ffmpeg -i ref.mp4 -vf fps=1/5 f%02d.jpg`), look at who wears what, write one line per character, run outfit.mjs, paste the output into `story.js`.

## 20. Look-dev tooling (from building `example/advert-wives`)
- `tools/framecheck.mjs [step]`: framing linter. Samples every shot (first/mid/last + every `step` frames) and reports cards or effects that are off-screen, mostly cut off (<3 of 5 body points), closer than 1.6 m to the lens, and cameras inside a placed model's box (named by kit key). Exit code 1 on problems. Needs `window.frameReport`/`window.SHOTS` (engine/main.js).
- FX / card `anchor`: `{ anchor: 'center' | 'burst' | 'top', y: <world height of the artwork centre> }` places a card by its artwork, not its soles (`center` = art centred at design y500: paper, heart, photo, envelope; `burst` = fxBurst; `top` = fxStars/fxZ above a head). Replaces hand-written offset helpers.
- Draft mode: `DRAFT=1 node render.mjs ...` renders 540x960 look-dev frames (~2x faster per frame, ink/DOF widths scaled). Never use for the final.
- `render.mjs` now defaults to `min(cpus, 3)` workers (WORKERS=1 = serial). A 4-worker vs serial comparison on 8 frames matched byte for byte on 7 and differed by a 16x16 px patch on one, and a serial re-render of that frame differs by the same patch, so the old glitch warning is retired.
- `rigs.pose` skips a clip the rig does not have (console warning once) instead of throwing; animal clip lists per rig are in `lib/env/INDEX.md`.
- `tools/wordframes.py words.json "newspaper" "get married"`: frame numbers of spoken words, so cues land on the word.
- `finish.sh`: QA sheet now samples 40 tiles across the whole video (was the first ~20 s).
- `engine/roman.js`: 13 frontier outfits (`lonely`, `lonelyIn`, `miner1-3`, `cowhand`, `editor`, `newsboy`, `lady`, `lady2`, `bride`, `groom`, `pastor`) built from the wardrobe garments.
- `example/advert-wives`: second modern example (3 interiors, 12 animals, press/newspaper effect cards).

## 21. Channel strategy layer (from a creator breakdown of channels that grew fast)
- `SKILL.md` "Channel strategy" section: one thing per channel, repeatable formula, change something (voice, language), question-style titles that never contain the answer, series loop, mute test, how to read swipe-away data.
- Stage 2/3 now require curiosity-question titles and a hook of at most 16 words / 4 s with no throat-clearing openers; narrator voice should not be the default documentary voice.
- `tools/hookcheck.py script.txt "Title" [--phrases work/phrases.json]`: lints the hook and title (length, openers, answer leak, topic-label titles, speech start, hook duration).
- `setup.sh` writes a `channel.md` template into every new project.

## 22. Method layer ported from WinkLore/ricksclips-style-shorts (MIT)
Analysed that repo (Remotion + three.js card shorts; 8-step method, 27-row gate, measured style numbers, 3 checks, Blender route) and ported what fits this engine:
- `tools/still_frame.py` (as shipped, needs only ffmpeg + numpy): motion amount per 0.5 s / 1 s against 29 measured reference hooks.
- `tools/camcheck.mjs` + `camcheck.py`: their smooth-camera test (one bell per move, no shakes, no sudden zooms, never dead > 13 f) re-done without OpenCV on the story's own camera path (`window.camMotion`), so it runs before any render. First run on advert-wives found real problems: `kicks` at f497/f1300 are a decaying +-700 px shake, f1085/f1285 are exponential zooms, a 26 f dead stretch at f955, one stop-go move at f1052.
- `framecheck.mjs` gained a `cards-overlap` rule (their collision check, cards standing inside each other).
- `docs/GATE.md` (20-row gate, tools marked [auto]), `docs/STYLE_NUMBERS.md` (measured colour/light/framing/acting/camera numbers), `templates/` ONE_SHEET, NOTES, DIRECTION; `setup.sh` copies them to `<project>/docs/`.
- `GRADE=warm bash finish.sh` applies one global grade (contrast up, saturation x1.3, warm, shadows without blue).
- Not ported: Remotion starter, the Blender/Cycles route, collisions on Quaternius-skinned bodies, always-on captions (this kit keeps captions opt-in).

## 23. Many more SFX, and no more music
- `lib/sfx/` grew from 232 to 580+ CC0 files (about 1 MB -> 7 MB): Kenney Interface Sounds (100), Digital Audio (62), Sci-Fi Sounds (73), UI Audio (26 of 51 kept), plus 77 original cartoon sounds and 13 ambience beds generated by `tools/make_cartoon_sfx.py` (deterministic, CC0). `lib/sfx/CATALOG.md`, `index.json` (paths relative to `lib/sfx`) and `tools/sfxfind.py <words>` make them findable.
- Music removed from the pipeline: `mix.py voice sfx.wav [out]` (SFX only; an old `music.wav` argument is ignored with a note), `SKILL.md` no longer tells the model to make or offer a music bed and now says explicitly not to; `example/wishing-well` and `example/advert-wives` write `sfx.wav` only (re-tested: SFX -6.0 dB vs voice). `example/soldier/audio.py` is the old standalone version and still contains music.

## 24. Camera study of the five reference shorts (exactly 5 fps)
- `tools/camstudy.py`: samples videos at 5 fps, tracks background pan/zoom, finds transitions, writes `docs/camera_study.json`. Result in `docs/CAMERA_STUDY.md`: push-in 70 % of shot time (median 9.3 %/s), pull-out 17 % (8.7 %/s), pan 10 % (<= 0.145 frame-widths/s), hold 4 %; constant speed inside a move (not a bell), eases out only at the end; a transition every ~2.6 s; no shakes or rolls.
- `engine/motion.js`: `camMove` / `camChain` / `CAMSTUDY` build cameras from those numbers (start pose + moves). `camFromKeys` kept for curved paths.
- `tools/camcheck.py`: the "one bell per move" rule (taken from the other repo) is replaced by a stop-go test because the references run at near-constant speed; it now also prints each shot's kind and zoom/pan rate at 5 fps and the time share vs the study, and warns outside 3-25 %/s.
- `example/advert-wives/story.js` cameras rewritten with `camChain` (camcheck PASS: 0 shakes, 0 sudden zooms, no stalls); the walking procession slowed to 1.2 m/s so a legal pan can follow it. The finished MP4 was NOT re-rendered.
