# Asset license log (kit v3) - keep one of these per published video
Columns: asset | source page | downloaded | license | credit text | modifications. Everything bundled in `lib/` is CC0 or MIT, so the kit may be redistributed.
| asset (in kit) | source page | downloaded | license | credit (optional for CC0) | modifications |
|---|---|---|---|---|---|
| lib/chars/Superhero_Male_FullBody.* (puppet skeleton, never rendered as a 3D body) | quaternius.com/packs/universalbasecharacters.html | 2026-12 (user-supplied zip) | CC0 | Quaternius | textures downscaled to 1024 px |
| lib/ual_ue_clips.json (46 mocap clips) | quaternius.com/packs/universalanimationlibrary.html | 2026-12 (user-supplied zip) | CC0 (lib/ual_LICENSE.txt) | Quaternius | extracted from FBX, root/end-bone tracks removed |
| lib/env/kk/*.glb (25 buildings) | kaylousberg.com KayKit Medieval Builder | 2026-12 | CC0 | KayKit / Kay Lousberg | none (toon-shaded at runtime) |
| lib/sfx/*.ogg, jingles/ | kenney.nl/assets/impact-sounds, /rpg-audio, /music-jingles (via public GitHub mirror kapishdima/soundcn) | 2026-12 | CC0 | Kenney | none |
| lib/three.module.js, loaders, utils | github.com/mrdoob/three.js r160 | 2026-12 | MIT | three.js authors | none |
| vendor/toon.ts | github.com/mromidev/claude-animated-shorts | 2026-12 | MIT | mromidev | extended in roman.js |
Not bundled but catalogued (ASSETS_CATALOG.md, all CC0): Kenney town/castle/nature/city kits, Quaternius medieval village + fantasy props megakits.
Other CC0 sources worth adding on demand: Poly Haven (models/HDRIs), ambientCG (surfaces), Quaternius Ultimate House Interior / Furniture / Animated Animals packs (check each pack page: CC0 vs QAL).
## Rules
- Bundle and redistribute only CC0/MIT. Fab/Megascans, Blendkit, Poliigon, KitBash3D, CGTrader, TurboSquid, Synty and Unity Store assets may be used in rendered videos where their licence says so, but their raw files must never go into this kit or any downloadable project.
- Skip anything marked Editorial, anything with real logos/brands, and verify the live licence text when downloading; log it here.
- CC BY assets need credit in the YouTube description (Title, Author, Source URL, License). Leave your own upload on the Standard YouTube License.

| lib/env/ph/* (37 props: furniture, clocks, lamps, doors, gates, rocks, rat) | polyhaven.com (api.polyhaven.com) | 2026-12 | CC0 | Poly Haven (optional) | glTF 1k; textures cut to 512 px diffuse only, other maps removed from the gltf |
| lib/animals/* (12 skinned animal rigs) | quaternius.com/packs/ultimateanimatedanimals.html | 2026-12 (user-supplied zip) | CC0 | Quaternius | none |
| lib/env/hi/* (123 house-interior props) | quaternius.com Ultimate House Interior Pack | 2026-12 (user-supplied zip) | CC0 | Quaternius | OBJ->GLB (tools/obj2glb), flat colours only |
| lib/env/props/* (94 fantasy props) | quaternius.com Fantasy Props MegaKit [Standard] | 2026-12 (user-supplied zip) | CC0 | Quaternius | base-colour texture only, 512 px |
| lib/env/mv/* (176 modular village pieces) | quaternius.com Medieval Village MegaKit [Standard] | 2026-12 (user-supplied zip) | CC0 | Quaternius | same |
| lib/env/nat/* (63 nature models) | quaternius.com Stylized Nature MegaKit [Standard] | 2026-12 (user-supplied zip) | CC0 | Quaternius | same |
| lib/env/city/* (54 downtown pieces) | quaternius.com Downtown City MegaKit [Standard] | 2026-12 (user-supplied zip) | CC0 | Quaternius | subset, same |
| lib/ual2_clips.json (42 more mocap clips) | quaternius.com Universal Animation Library 2 [Standard] | 2026-12 (user-supplied zip) | CC0 (lib/ual2_LICENSE.txt) | Quaternius | finger/root tracks removed |

## Method files from WinkLore/ricksclips-style-shorts (MIT, (c) 2026 WinkLore)
`tools/still_frame.py`, the smooth-camera logic in `tools/camcheck.py`, `docs/GATE.md` and `docs/STYLE_NUMBERS.md` (adapted), `templates/*.md`. No Ricks Clips frames, characters or audio are included.
