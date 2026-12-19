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
