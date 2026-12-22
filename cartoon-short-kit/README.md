# cartoon-short-kit v3
Audio in, finished vertical cartoon short out. **2D bean-head cards in an inked, painted 3D world** (three.js r160 in headless
Chromium, CPU WebGL, no GPU), with sound effects (no music) at half the voice level. 1080x1920, 30 fps.

## What is new in v3
- **2D puppet driven by 3D mocap** (`engine/puppet.js`): a hidden Quaternius skeleton plays 46 CC0 clips (walk, dance, interact, idle-talking,
  torch, sword, sit...). Only bone directions are projected onto the flat card's arms and legs, so the character stays a cartoon card.
  `const o = Puppet.opts([['Walk_Loop', f/30, 1]], {view: 70}); R(T,'civA',{...o, expr:'smile'}, pos)`
- **Story-built worlds from CC0 building kits**: export `buildWorld(E)` and `updateWorld(f, state)` from `story.js` and the engine builds your world
  from glTF models (`E.env.load/place`, toon-shaded + inked) instead of the bridge demo. 25 KayKit buildings ship in `lib/env/kk/`;
  `ASSETS_CATALOG.md` lists ~1,400 more CC0 models (Kenney, Quaternius, KayKit).
- **Asset library** (all CC0, ~500 models + 12 animated animals + 87 mocap clips; see `lib/env/INDEX.md` for names and scales): house interiors (`hi`, `ph`), tavern/market props (`props`), modular village (`mv`), stylized nature (`nat`), downtown city (`city`), KayKit buildings (`kk`), animals (`lib/animals`, 3D rigs for the world: cows, horses, dogs, deer...). `tools/obj2glb` converts OBJ-only packs.
- **Interiors and props** (`lib/env/ph/`, 37 Poly Haven CC0 models: dining table/chairs, beds, shelves, clocks, chandelier, lantern, stove, fire pit, doors, gates, rocks, a rat). They are photo-scanned, but the toon + ink passes make them match the cartoon look. `example/interior/room.js` builds a furnished room (scale props x1.3 so they fit a 2.25 m card). Poly Haven also has HDRIs/textures and ambientCG has surfaces (both CC0) for future additions.
- **Big SFX library** (`lib/sfx/`, 580+ CC0 files, ~7 MB): Kenney impacts/footsteps/foley/jingles, interface blips, digital zaps, sci-fi, UI clicks, plus 77 original cartoon sounds (boing, bonk, splat, slide whistle, honk, rimshot...) and 13 ambience beds. Browse `lib/sfx/CATALOG.md`, search with `python3 tools/sfxfind.py <words>`, regenerate our own set with `tools/make_cartoon_sfx.py`. `audio.py` has a `sample('cartoon/bonk.ogg', pitch)` helper; layer 2-3 sounds per hit.
- **mix.py**: the audio rule as code. SFX = 50 % of voice (gated RMS, -6 dB) with peaks <= 0.7x voice peak, no music, one linear gain + peak limiter, no ducking.
- **words2phrases.py**: use TTS word timestamps (ElevenLabs returns them) instead of timing.py / whisper.
- **Parallel render is the default** (min(cpus,3) workers; `WORKERS=1` for serial). `DRAFT=1` renders 540x960 look-dev frames. `node framecheck.mjs` lints framing (off-screen / cut-off / too-close cards, camera inside a model) before you spend a stills sheet. `python3 wordframes.py words.json "word"` gives the frame a word is spoken on.
- New cast bits: `hold` props (lantern, notebook), outfits `mayor`, `keeper`, face `tired`.
- Examples: `example/wishing-well/` (25 s, 11 shots), `example/advert-wives/` (43 s, 12 shots, interiors + animals + effect cards) and the original `example/soldier/`.

## Layout
`engine/` renderer, cards, motion, puppet | `lib/` three.js, loaders, puppet skeleton + clips, KayKit buildings (all licences CC0/MIT) |
`tools/` setup.sh, render.mjs, sheet.py, mix.py, finish.sh, timing.py, words2phrases.py | `example/` two finished stories | `vendor/toon.ts` Pen library (MIT).

## Quick start
```
bash tools/setup.sh ~/shorts/my-short            # copies engine + assets, builds toon.js
cd ~/shorts/my-short
python3 words2phrases.py words.json              # or: python3 timing.py voice.mp3 script.txt --out work
# edit web/story.js (shots, cameras, buildWorld, actors) and audio.py (cue table)
node framecheck.mjs                              # framing lint (fix everything it names first)
node camcheck.mjs                                # camera test + per-shot push/pull/pan rate vs the 5 fps reference study (docs/CAMERA_STUDY.md)
python3 still_frame.py out/draft.mp4 0-8         # motion amount vs 29 reference hooks (first 3 s >= median)
DRAFT=1 node render.mjs stills/a "5,40,90"; python3 sheet.py stills/a stills/sheet_a.jpg     # look check (draft res)
node render.mjs frames "0-<N-1>"                 # ~1.5 s/frame at 1080x1920 on 1 core
python3 audio.py && python3 mix.py voice.mp3 sfx.wav && bash finish.sh "Title"
```
Credits: three.js (MIT); Quaternius Universal Base Characters + Universal Animation Library (CC0); KayKit Medieval Builder (CC0);
toon.ts from mromidev/claude-animated-shorts (MIT). See CHANGES.md for the engineering log.

## Wardrobe (clothes as images)
60 ready-made garments are PNG layers in `lib/wear/` (see `lib/wear/CATALOG.md`, preview `docs/wardrobe_dressup.jpg`). In `story.js` `buildWorld(E)`: `await window.wearLoad(['uniform_red','cap_officer_blue'])` (or `'all'`), then give an outfit `wear: { torso:'uniform_red', hat:'cap_officer_blue', face:['headset_black'] }` (slots: `back, torso, robe, over, hat, face`; `sleeve`/`pants` = hex colours for the limbs). Make new garments or your own artwork decals with `node tools/wardrobe/gen.mjs spec.json lib/wear` (spec format: `tools/wardrobe/wardrobe.json`). Only original or properly licensed images as decals; no real brands.

**Clothes for any video:** `node tools/wardrobe/outfit.mjs captain "dark blue uniform with gold star patch, black peaked cap with gold crest, round glasses, red scarf"` paints those garments and prints the `wear:` line to paste into the character. Add `--ref frame.jpg` to take unnamed colours from a reference frame. For anything it can't express, write a spec (`tools/wardrobe/wardrobe.json` format) and run `tools/wardrobe/gen.mjs`.
