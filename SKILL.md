---
name: cartoon-audio-short
description: Make a vertical animated cartoon short. Offers 10 ideas, writes the script, then turns the voiceover (uploaded, or generated with ElevenLabs if connected) into a finished MP4 with sound effects (no music) at half the voice level. 2D cartoon cards animated by 3D mocap inside a 3D world built from CC0 models. Use for any cartoon short or animated story video request.
---

# Cartoon short: idea → script → voiceover → finished MP4

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with black ink outlines, depth-of-field and gliding cameras. **The characters are always 2D cards; the 3D mocap only drives their limbs (Puppet), never a 3D body is rendered.** The world is built from primitives plus CC0 glTF models (toon-shaded and inked). The output is 1080x1920, 30 fps, exactly as long as the voiceover. The voice is unchanged. The sound effects (no music) come from the CC0 library plus synths and sit at **50 % of the voice level**. Proven on "The Soldier Who Never Left" (19.7 s) and "The Wishing Well" (25.2 s, 11 shots, Puppet + KayKit buildings).

## Rules
- Stories, characters and shots are always original. Never recreate another creator's video shot for shot. Offer an original take on the same idea instead.
- No real, named living people as characters, and no brand mascots or logos.
- No captions unless the user asks. Diegetic text (a carved message, a sign) is fine, and it must read correctly (not mirrored).
- Never edit or re-time the voice. The picture is timed to it, and every visual reaction lands 0-3 frames before its word.
- **No music.** Do not write, add or offer a music bed; the soundtrack is the voice plus sound effects only. **Audio levels:** SFX sit at 50 % of the voice level (−6 dB, gated RMS) or slightly less, with peaks capped so no hit pokes out over the narration. Always mix with `mix.py`, never by hand. Use no ducking or compression that would change this ratio; only one linear gain plus a peak limiter goes on the whole mix.
- **Assets must be CC0 / MIT / equivalent (safe for YouTube monetisation).** The kit ships Quaternius + KayKit CC0 assets; `kit/ASSETS_CATALOG.md` lists more (Kenney, Quaternius, KayKit). Verify the licence on the host page before adding anything else, and never use ripped or unlicensed models. Log every asset in `kit/ASSETS_LICENSE_LOG.md` (page, date, licence). Bundle/redistribute only CC0/MIT; non-CC0 marketplace assets (Fab, Poliigon, KitBash3D, Sketchfab CC BY...) may be used in a render only if the licence allows video and credit is given, never put into the kit. Skip Editorial and branded props.
- Keep the user informed with a task list. Send a stills contact sheet before the long render.

## Channel strategy (what separates shorts that get views from the copies)
The format is not saturated; copies are. Channels that take off pick ONE repeatable idea and make it theirs. Apply this at intake and in Stages 2-3:
- **One thing per channel**, sayable in a few words ("secret hideouts", "a genius who survives disasters", "why a pilot did something strange"). If the user has no channel yet, ask for it in the intake and save it in the project's `channel.md` (setup.sh creates the template); every later idea must fit it.
- **Repeatable formula**: same idea + new object ("How a couch becomes a secret hideout"), or same character + new adventure. Offer ideas as a series, not 10 unrelated topics, once a channel concept exists.
- **Change something** so it is not the same short everyone saw: a different narrator voice (do not default to the deep documentary voice; try 3 and say which), a new setting or character look, a new angle. Ask whether to narrate in the user's own language (the engine is language-neutral; ElevenLabs voices are multilingual).
- **Title = a question the viewer needs answered**, never the answer: "Why he made his plane leak on purpose", not "Facts about planes". Repeat one title skeleton across the series ("Why he ...", "How a ... becomes ...").
- **The first second decides distribution** (YouTube tests a small group first). Hook rules in Stage 3. Mute test before posting: with the sound off and the name hidden, would a viewer know it is this channel's?
- **Series loop**: when the format is a character on a run of adventures, end with one question that sets up the next episode ("What should he escape next?"); the best comment becomes the next video. Offer it, never force it.
- **After posting**: swiping away in the first 2 s = the hook is the problem; leaving mid-video = the story is. Change one thing per short.

## Stage 1: Intake (always first)
If an audio file is already attached, skip to Stage 4. If a script was also given, use it for the timing.
Otherwise ask one AskUserQuestion (or plain text if that tool is missing): **"Where are you starting from?"**
- **Generate the voiceover for me** (only if an ElevenLabs tool is connected): after the script is approved, pick a fitting narrator voice with `creative_list_voices` (say which one), generate ONE take, and keep the **word timestamps** it returns (they replace Stage 4.1). Tell the user the credit cost.
- **Voiceover ready**: ask them to upload it, plus the script text if they have it (the script makes the timing exact). Go to Stage 4 when it arrives.
- **I have a script, need the voiceover**: tighten the script per Stage 3 if needed, give it back with recording tips, ask for the upload, then go to Stage 4.
- **Need video ideas and a script**: go to Stage 2.
Also ask the target length if they haven't said. The default is 20-30 s; 45-60 s is allowed.

## Stage 2: 10 video ideas
Give exactly 10 ideas in one reply, numbered, and ask the user to reply with a number (or "more"). Each idea gets:
- **Title** (5-10 words, a curiosity question that does NOT contain the answer, e.g. "Why he never left his post"). If a channel concept exists in `channel.md`, reuse its title skeleton.
- **Hook line**: the first spoken sentence, a paradox stated as fact ("A man sold the Eiffel Tower. Twice.").
- **The twist** in one line (the ironic payoff that ends the video).
- **Why it animates well**: the 2-3 big visual moments (a collapse, a reveal, a chase).
- **True or legend**: say plainly whether it is documented history, a disputed account or folklore.

What makes an idea "perfect" for this format:
- One surprising story with a physical cause and effect you can show.
- A clear everyman character, stakes that escalate, and a twist in the last line.
- A setting that can be built from simple 3D shapes plus cartoon cards (towns, bridges, ships, castles, deserts, labs, palaces).
- Mix the 10 across eras and themes: ancient, medieval, 1800s, modern, science, animals, inventions, disasters, weird laws, lucky accidents.
- For anything presented as true, verify the key facts with a web search before offering it. Don't present a viral legend as fact. If the user wants it anyway, frame it as "legend says".
- No real living people as the butt of a joke, nothing graphic and nothing political.

## Stage 3: Script (after they pick)
Write the narration only (no stage directions in the spoken text), sized at about 3.7 words/s: 20 s ≈ 75 words, 30 s ≈ 110, 60 s ≈ 220. Formula:
1. **Hook** (sentence 1, no setup): the absurd fact, **16 words or fewer, spoken in under 4 s, never "today I'll tell you about..." / "did you know" / "have you ever"**. Test: would B beat A? (A "Today I'll tell you about a pilot" vs B "This pilot made his plane leak on purpose"). Run `python3 tools/hookcheck.py script.txt "<title>" [--phrases work/phrases.json]` and fix what it flags before presenting the script.
2. **Setting** in 1-2 lines: when, where, who, a concrete detail.
3. **Escalation**, 2-4 beats, each bigger. Others doubt or mock. Use one exaggeration joke.
4. **Mystery or pivot**: "But when..." / "You see," introduces the real mechanism, often with an everyday analogy.
5. **Twist / payoff**: short, ironic, and the last words of the video.
Use plain spoken English, contractions, sentences around 8-15 words, and numbers written as words. Never describe what the viewer already sees.

Then reply with:
- The script in a copyable block, with the word count and estimated length.
- A one-paragraph visual plan (the shots you'll animate).
- Recording tips: one steady narrator voice that is NOT the stock deep documentary one every channel uses (pick something with character that fits the channel and say why); ElevenLabs works well (a deep narrator voice, speed about 1.05-1.1, stability about 45-55 %). Mp3 or wav is fine. Leave natural pauses at sentence ends. Export without music.
- The ask: **"Upload the voiceover when it's ready and I'll make the full video."**
Keep the final script text. It drives the timing in Stage 4, so no speech recognition is needed. If they recorded a changed version, ask for the final text.

## Stage 4: Build the video (after the voiceover is uploaded)
Do everything from here without stopping. Ask only if the timing cannot be resolved.

### 4.0 Get the kit
The code kit ships **inside this skill folder** at `kit/` (engine, tools, worked example, plus vendored three.js r160 and the `toon.ts` Pen library from github.com/mromidev/claude-animated-shorts, both MIT). Locate the folder with `find / -name SKILL.md -path "*cartoon-audio-short*" 2>/dev/null` and treat its `kit/` as read-only.

Then run `bash <skill>/kit/tools/setup.sh ~/shorts/<slug> [wishing-well|soldier|advert-wives]` (it prints the absolute project path: use that, `~` may not be your home). It copies the engine, tools and the example story (`wishing-well` by default, or pass `soldier`) into the project, along with `lib/` (three.js r160, loaders, the puppet skeleton + 46 mocap clips, 25 CC0 KayKit buildings), builds `toon.js` from the vendored `toon.ts` with Node 22 `module.stripTypeScriptTypes`, and links Playwright. No network is needed.
- Requirements: Node 22.6+, Python 3 with numpy + Pillow, ffmpeg, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium` if missing).
- If package registries are blocked, git over GitHub usually works. Never disable TLS or route around the proxy.
- Chromium: use the pre-installed Playwright browser with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. That gives CPU WebGL at about 3-10 s per frame.

### 4.1 Timing
If the TTS returned word timestamps (ElevenLabs does), save them as `words.json` (`[{word,start,end}]`) and run `python3 words2phrases.py words.json`. They are exact; no ASR is needed. Otherwise run `python3 timing.py voice.mp3 script.txt --out work`.
- With whisper or faster-whisper installed, it uses word timestamps.
- Otherwise it aligns script phrases (split at punctuation) to silence-detected speech segments, with a DP that matches syllables to duration and penalises sentence ends inside a segment and long gaps inside a phrase.
- With no ASR and no script, ask for the script. Claude cannot hear audio.
- Check `work/phrases.json`: pauses should fall at sentence ends. Total frames = round(duration × 30).

### 4.1b Method layer (from WinkLore/ricksclips-style-shorts, MIT): every mistake becomes a check
- **One sheet per short** (`docs/ONE_SHEET.md` copied into the project): a table of every shot, the one thing to look at, and the WORD each gag lands on. Anchor gags to words (`tools/wordframes.py`), not seconds, so a new voice only changes the word file.
- **NOTES.md ledger** (`docs/NOTES.md`): number every note the user gives, with their words. Check every look-check sheet against the whole list before showing it. A note that can be measured also becomes a check.
- **Write a gag's direction before building it** (`docs/DIRECTION.md`): who does what frame by frame, anticipation 4-6 f, action 1-2 f, overshoot, settle 6-10 f, others react 6-9 f later, and why. No reason in the scene = out.
- **Measured targets** are in `docs/STYLE_NUMBERS.md` (colour, light, framing, acting, camera). Use the numbers, not taste. When something looks flat, do not tweak: ask "what do they do that we do not?" and measure it.
- **Hook**: frame 0 is already mid-action, readable at phone size, one protagonist doing a physical action in cycles, something new every 1-1.5 s, camera pushes wide to close and reveals on the key noun. Shots are short: the references cut or dissolve about every 2.6 s (median shot 1.6-3 s), so split any story beat longer than ~5 s into two shots.
- **Never satisfy a number with fake motion.** If `still_frame` is low, add acting (a bigger action, earlier reactions), never shakes or sudden zooms: `camcheck` fails those.

### 4.2 Shot plan (`work/PLAN.md` before code)
Make one row per shot: frames, words, setting, light, camera move, characters/poses/expressions, effects and SFX cue.
- Frame 0 is already the hook image.
- Usually one shot per phrase. Merge tiny phrases into the next shot.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert close-up on the key object → reaction close-up → environment move for the payoff.
- Use light for beats: day for normal, golden for decline or drama, night-blue for explanation. A time jump gets a 6-frame white flash.
- The twist line gets a sting (everything cuts to silence for a beat, then a low hit, push-in with roll). The last shot's physical payoff lands on the final word.

### 4.3 World
**Preferred: build the world inside `story.js`.** Export `buildWorld(E)` (E = `{THREE, scene, env, M, toon, add, tbox, DECK, P, T, grad, sun}`) and `updateWorld(f, state)`; the engine then hides the bridge demo and calls them. Load models with `await env.load(key, './lib/env/kk/house.gltf.glb')` and place with `env.place(key,{x,y,z,ry,s,tint})` (toon material + ink are applied; KayKit scale ~4.6 reads right next to a 2.25 m card). Compose a plaza, a landmark set piece built from primitives (see the well in `example/wishing-well/story.js`), rings of houses, trees/rocks, hills and mountains; drive pop-ins, lowering ropes etc. as pure functions of the frame in `updateWorld`.
Traps found on the Wishing Well: far hill/mountain spheres go near-black under the 2-step toon gradient, so give them an emissive lift; a ground disc needs a real hole where a shaft opens; a camera inside a placed model's box shows a flat colour wall, so look-dev every shot; hide roofs/rails that block a top-down or low shot (and pop them back in on a camera move, not a cut).

**Asset library (all CC0, in `kit/lib/`; names and scales in `kit/lib/env/INDEX.md`; licence rows in `kit/ASSETS_LICENSE_LOG.md`).** Pick by setting:
- Village / medieval: `env/kk` (whole buildings, s~4.6), `env/mv` (modular walls, roofs, doors, stairs, fences, wagon), `env/props` (anvil, barrels, stalls, chests, books, potions, torches, weapons; s~1.3), `env/nat` (trees, pines, bushes, flowers, grass, rocks).
- Homes and rooms: `env/hi` (kitchen, bathroom, beds, couches, shelves, doors, windows, lamps, plants; s~0.6), `env/ph` (Poly Haven furniture, clocks, chandelier, stove; s~1.3), `example/interior/room.js`.
- Modern town: `env/city` (brick buildings, streets, sidewalks, bollards; s~1.3).
- Animals (3D, skinned, toon-shaded, never a stickman): `window.rigs.load('Cow','./lib/animals/Cow.gltf')`, `inst = rigs.make('Cow')`, then every frame `rigs.pose(inst,{x,y,z,yaw,s,blend:[['Eating',t,1]]})` from `updateWorld`. Scales: cow 0.46, horse 0.54, donkey 0.48, dog 0.27 (they are authored ~4 units tall); they face +Z. Clips: Idle, Idle_2, Idle_Headlow, Eating, Walk, Gallop, Jump, Attack, HitReact, Death. Use them as living background (dog trots across the plaza, cow grazes) and as story props.
- Mocap for the 2D cards: 87 clips from two Quaternius libraries, e.g. Walk_Loop, Walk_Carry_Loop, Idle_Lantern_Loop, Idle_Talking_Loop, Dance_Loop, Interact, Yes, Farm_Harvest/PlantSeed/Watering, TreeChopping_Loop, Chest_Open, OverhandThrow, Sword_*. List: `Puppet.clips`. Deep bends are clamped (`maxTilt`) so the flat card stays readable.
- A pack that ships only OBJ/FBX: `node tools/obj2glb/conv.mjs <folder> <out>`; then keep the base colour only. Never add a non-CC0 asset to the kit.
When a story needs a setting, assemble it from these sets before building primitives; look-dev every shot (camera inside models, scale vs the 2.25 m card, floating props), and keep an entry per used asset in the license log.

**Interiors:** `kit/lib/env/ph/` has 37 Poly Haven CC0 props (tables, chairs, beds, shelves, clocks, chandelier, stove, doors, gates, rocks) and `kit/example/interior/room.js` builds a furnished room (primitive floor and walls + props at scale x1.3). Interior shots need a camera inside the box: hide the near wall or keep the camera in the opening, and light with a warm point light plus the lantern. Photo-scanned trees are far too heavy for CPU rendering, so use KayKit/Kenney trees outdoors.

The classic route (editing the bridge world in `web/main.js`) still works. Keep the engine sections: toon materials, ink contract, `add`/`tbox`, sky, lights, cards, render targets/post, `applyLight`, `drawActors`, `swapForNd`, `renderFrame`. Replace the example world between `// ---------- world ----------` and `// ---------- cards ----------`, plus the story parts of `worldState()`.
- Build from primitives with painted canvas textures (`paint.js`: planks, beams, rotten wood, stone, moss/ivy, grass, dirt, plaster, roof tiles, marble, banners, carved text). Write new painters in the same flat-with-dark-seams style.
- Use `tbox` for constant texel density, a 2-step toon gradient, and fog = horizon colour.
- Background: hills (half-buried spheres), mountains (cones + snow caps), cypress/pine trees, distant houses, painted cloud billboards.
- Set pieces (collapses, falls, doors) are pivoted groups driven by 0..1 progress from `worldAt(f)`, with eased and staggered parts.
- Curved diegetic text uses planar UVs. Check it isn't mirrored.

### 4.4 Cast (`web/roman.js` → `web/toon.js`) and Puppet
- **Puppet (2D card animated by 3D mocap):** `const o = window.Puppet.opts([[clip, tSec, weight]], {view, mirror, amount})` returns `{rig, tilt, headTilt, bob}`; spread it into `romanFront` opts (`R(T, key, {...o, expr, seed}, pos)`). `view` is the camera angle on the body (0 front, 90 profile), `amount` (0.7) scales the motion, and blending is a weighted list. Clips (UE names): Idle_Loop, Idle_Talking_Loop, Idle_Torch_Loop, Walk_Loop, Jog_Fwd_Loop, Sprint_Loop, Dance_Loop, Interact, Push_Loop, Sword_*, Sitting_*, Death01, Hit_*, etc. (list: `Object.keys` of `lib/ual_ue_clips.json`). Cartoon proportions are kept: only bone directions and foreshortening are applied. Card L = the character's right side, so use `mirror` when a pose looks flipped.
- Props at the hand: `opts.hold = {kind:'lantern'|'notebook', side:'L'|'R'}`. Outfits include `mayor`, `keeper`; face `tired`.
- `romanFront(p, outfitKey, opts)` draws on a 600x1000 design canvas with soles at y=975. The card is 2.25 m tall, so 1 unit = 0.00225 m.
- Add outfits to `OUTFITS` (tunic/cape/armor/helmet/hair/cap/beard/apron/dress/toga) and new headgear and props in the same style.
- Arm poses: hang, spear, point, up, wave, hip, belly, temple (+swirl), lift, reach (+lift), cheek, shield, cross, thumb.
- Expressions: the toon.ts FACE set plus snore, stubborn, squint. Extend FACE for more.
- Rebuild after edits with `cat web/toonbase.js web/roman.js > web/toon.js`. Render a character test sheet before using new designs.
- Billboards turn on yaw only, get a contact blob and an alpha-tested shadow, and are never inked by the world pass.
- Build card keys from `q()`-rounded values (so the canvas redraws only on visible change).
- A detached part (e.g. a lifted helmet) is its own card, aligned with `headCenter(seed)`: y = DECK + (partY − hc) × 0.00225.

### 4.5 Motion: smooth and alive (`web/motion.js`)
- **Cameras follow the measured study of the reference shorts (`docs/CAMERA_STUDY.md`, 5 fps)**: `camChain(f, {pos, look, fov}, [{b, move:'push'|'pull'|'pan', pct, drift}], shotStart)`. Every shot is a slow, constant-speed push toward the protagonist (70 % of shot time, median 9.3 %/s, range 5-14; 22 %/s only for a hero establishing push), a pull-out to reveal a consequence (17 %, ~9 %/s), or a pan that follows a walker (10 %, at most 0.145 frame-widths/s). It never rests (hold ~4 %), has no shakes, rolls, kicks or sudden zooms, and eases out only in the last ~12 % of the shot. Start wide, end at a mid close-up. If a walker would need a faster pan, slow the walker or move the camera back. `camFromKeys` still exists for special cases (curved `path` moves), but do not use `kicks` or rolls.
- **Continuity**: prefer continuous moves (pull back from a close-up into the wide, rack focus, crane through the deck, push into an object). Hard cut only on place or time jumps, with a flash.
- **Characters never freeze**: apply `idle(f, seed)` to every card, `blinkAt` blinks, and head bobs on stressed words.
- **Actions**: anticipation → `back` overshoot → `spring` settle. A stamp is a 2-frame dip + dust puff + kick. Laughs are an alternating tilt + bob.
- **Secondary motion**: banner cloth waves, leaves/dust/drips/Zzz effect cards, flowing water. Something always moves.
- **Walks**: `walk()` gives distance + step phase. Feet planted, bob 3-7 %.
- **Lens**: DOF on close-ups and mediums (cInf 8-14 px), focus on the eyes. Wides are sharp. Racks take ~14 f.

### 4.6 Look check (before the full render)
Run the automatic checks first, in this order, and fix what they name:
`node framecheck.mjs` (framing, overlaps), `node camcheck.mjs` (smooth camera on the story's own path: no shakes, no sudden zooms, no stop-go inside a move, never dead > 13 f, and each shot's push/pull/pan rate printed at 5 fps against the studied language), then after a draft hook render `python3 still_frame.py out_or_frames.mp4 0-8` (motion amount per 0.5 s / 1 s against the measured reference; first 3 s must reach the median). Before sending a sheet, fill the relevant rows of `docs/GATE.md` (copy to `work/gate_<shot>.md`); one failed row = not shown. Report honestly where it still loses.
First run `node framecheck.mjs`: it lists cards/effects that are off-screen, mostly cut off or too close to the lens, and cameras inside a placed model, so fix those before looking at pictures. Then render stills at each shot's middle plus the transitions and key actions in draft resolution: `DRAFT=1 node render.mjs stills/a "5,40,..."` then `python3 sheet.py stills/a stills/sheet_a.jpg`. Look at the sheet and fix these traps:
- **Narrow vertical frame**: horizontal half-width = d·tan(hfov/2), with hfov = 2·atan(tan(vfov/2)·0.5625). At 4 m and fov 40 that is ±0.8 m, so stage characters in depth.
- Railings or posts across faces (camera inside the rail or ~2.5 m up). The camera path through houses, roofs or bushes. Foreground props under ~2 m away. The hero hidden behind a pillar.
- Mirrored text. A detached-part card offset the wrong way.
- Extrude material groups: 0 = caps, 1 = sides+top.
- Missing ink: debug the edge-only output. Ink radius ~2.5 px at 1080. The sky counts as far depth, not a card.
Send the sheet to the user with a one-line shot summary, then start the full render.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
Rewrite the cue table for the story; reuse the synths in `example/*/audio.py`. `audio.py` writes only the `sfx.wav` stem and does **no ducking and no mixing**. There is no music stem.
- **No music, so the SFX carry the energy.** Aim for a sound on every visible event (about 3 per second in busy stretches, fewer in calm ones), layer 2-3 sounds per hit (e.g. `thud_big` + `pop_1` + `whoosh_short`), vary repeats (different file, pitch ±10 %), and use a quiet **ambience bed** under each location (`ambience/*.ogg`, about 15 % of the SFX level, crossfade at shot changes). Silence is a tool: drop the ambience for the twist.
- **Use the library first** (`kit/lib/sfx/`, 580+ CC0 sounds; browse `CATALOG.md`, search with `python3 sfxfind.py <words>` e.g. `bonk`, `wood hit`, `door`, `coins`): Kenney impacts/footsteps/foley (root), `jingles/` stings, `interface/` blips and ticks, `digital/` retro zaps, `scifi/` lasers/engines/explosions, `uiaudio/` clicks, plus our own `cartoon/` set (boing, slide whistle, bonk, splat, squeak, honk, zip, pops, bubbles, ding, tada, sad trombone, record scratch, rimshot, drum roll, whooshes, sparkles, stamp, camera shutter, gong, bells, heartbeat, applause, snore, gulp, gasp, run, tiptoe...) and `ambience/` loop beds (wind, rain, river, ocean, crowd, town, night, crickets, fire, birds, thunder, machine hum). In `audio.py`: `sample('cartoon/bonk.ogg', pitch)`. Pitch 0.6-0.8 makes a hit heavier, 1.2-1.5 smaller/funnier. Synths remain for anything the library lacks. Credit "Sounds by Kenney (kenney.nl)" is optional.
- SFX on events (in frames/30): whooshes on big moves, thunk on stamps, rumble+crash on collapses, scrape on metal, ting on reveals, sting on the twist, creaks, snap, splash, snore, leaves, water ambience.
- Mix with `python3 mix.py voice.mp3 sfx.wav`. It sets the SFX to 50 % of the voice's gated RMS (−6 dB) with peaks capped at 0.7× the voice peak. It prints the measured levels: confirm SFX shows −6.0 dB vs voice or lower and the peak is under the voice peak.
- Lock picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.8 Render + finish
- Run `node render.mjs frames "0-<N-1>"` (about 2 s/frame per worker; it uses min(cpus,3) workers by default, `WORKERS=1` forces serial) with Bash `run_in_background`, watched by a Monitor loop that reports progress and catches errors or process exit. `RESUME=1` continues after an interruption. Don't run heavy Python at the same time on small machines.
- Run `bash finish.sh "Title"`. It applies one linear gain to about −14 LUFS plus a −1 dBFS peak limiter, encodes H.264 CRF 17 + AAC, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. Frozen spans ≥0.4 s or black frames need a fix.
- Deliver the MP4 with SendUserFile and a few lines on what each shot shows. Offer captions, tweaks, or the next idea from the list.

## Placement lessons (cost the most iterations on advert-wives)
- Effect cards are anchored at their soles. Give an FX `anchor: 'center'` (paper/heart/photo/envelope), `'burst'` (fxBurst) or `'top'` (stars above a head) and set `y` to the height you want the artwork to appear at.
- Visible half-width at distance d with vertical fov v: `d*tan(v/2)*0.5625`. At 5.4 m and fov 30 only about +-0.8 m is in frame: put the hero and the prop within that, do not rely on a wider story space.
- Streets: kk buildings face +z at ry 0 (rotate PI for the opposite row). Keep cameras between the rows. Keep trail/background action at least 12 m beyond the nearest building row.
- `nat` trees go huge and red under toon; use kk trees. Tall grass and big flower groups block cameras: only near arches/edges, small.
- Animals: not every rig has every clip (see `lib/env/INDEX.md`); missing clips are skipped with a warning.
- Get cue frames from `tools/wordframes.py` (word timestamps) instead of guessing.
- Run `node framecheck.mjs` after every camera or placement change.

## Engine gotchas (kept in the kit; keep them if rebuilding)
- `#include <fog_vertex>` / `<fog_fragment>` go on their own lines.
- The final pass writes `linearToOutputTexel(...)` (render targets are linear HalfFloat).
- The normal+depth pass swaps materials per mesh: world → normal/depth, cards → alpha-tested mask (rgb 0, a = depth), blobs/clouds/sky hidden, water → flat normal. Fog and shadows are off during it.
- Ink goes on the near side of depth jumps only. Creases come from the normal dot. Card neighbours are skipped. Ink fades at ~140-520 m.
- DOF: 48 taps with a per-sample CoC test (no foreground bleed).
- The sun comes from az/el per light preset. The shadow camera is centred on each shot's action.

## Rebuild notes for Puppet and models
- Puppet's hidden skeleton is Quaternius Universal Base Characters (CC0) + the Universal Animation Library clips (CC0), pre-extracted to `lib/ual_ue_clips.json` with root/end-bone/scale/non-pelvis position tracks removed (they lay the character flat).
- The skinned normal/depth pass shader needs `#include` lines on their own lines.
- Parallel rendering is byte-identical to serial in tests, but stays opt-in.

## Architecture (reference for editing the kit)
- `web/index.html` loads `main.js` (ES module) over a local HTTP server.
- `main.js`: renderer, toon materials, world, cards (1200x2000 CanvasTexture planes, origin at soles), passes colour (RT samples 4) → normal/depth → ink+grade (saturation, gain/lift, vignette, flash) → DOF to screen. It exposes `window.renderFrame(f)` and `window.ready`.
- `story.js` exports (optional `buildWorld`, `updateWorld`) SHOTS, `shotAt`, `camAt`, `dofAt`, LIGHTS/`lightFor`, `worldAt`, `actorsAt(f, T)`, `fxAt(f, T)`. All are pure functions of the frame.
- `render.mjs`: Playwright → `renderFrame(f)` → `toDataURL('image/jpeg', .95)` → `frames/f0000.jpg`.
- `mix.py`: gated-RMS level lock (SFX at 50 % of the voice, no music). `finish.sh`: linear loudness gain, limiter, encode, QA.
- Characters: the Pen API from mromidev/claude-animated-shorts `templates/bridge/toon.ts`, extended in the same module scope by the cast file.

## Wardrobe (clothes as images)
Characters are dressed with transparent PNG garment layers (`kit/lib/wear/`, 60 garments, catalog in `lib/wear/CATALOG.md`). Load them in `buildWorld`: `await window.wearLoad([...names])` or `'all'`. An outfit gets `wear: { torso, robe, over, back, hat, face, sleeve, pants }` (slot values are garment names, `face`/`over` may be arrays; `sleeve`/`pants` are hex colours for arms/legs). `robe` is floor length and hides the legs; a hat replaces the built-in cap or hair. Garments follow the body and head tilt from the mocap. Period looks: space crew (`uniform_*`, `labcoat_*`, `cap_officer_*`, `headset_black`), ancient court (`robe_*`, `crown_beads`, `official_cap`, `topknot_pin`, `armor_scale` + `helmet_plume_*`), everyday/medieval (`tunic_*`, `cloak_*`, `hood_*`, `apron_*`, `dress_*`). To make new clothes: edit or copy `tools/wardrobe/wardrobe.json` (kind, colours, emblem, optional `decal` with your own PNG) and run `node tools/wardrobe/gen.mjs spec.json lib/wear`; preview with `tools/wardrobe/sheet.mjs`. Use original designs only: no real brands or logos, and custom decals must be the user's own or licensed artwork.

**Dressing characters for any video:** for each character write one line ("dark blue uniform with gold star patch, black peaked cap with gold crest, round glasses") and run `node tools/wardrobe/outfit.mjs <name> "<line>" [--ref reference_frame.jpg]`. It paints the garments into `lib/wear/` and prints the `wear:` outfit line plus the `wearLoad` call. If a reference video is given, extract frames first, look at the outfits, then describe each one. Garment words it understands: uniform, lab coat, jacket, suit, hoodie, armour, tunic, robe, dress, apron, scarf, sash, cloak, hood, cap, peaked cap, crown, topknot, helmet, straw hat, top hat, beanie, glasses, headset, headband, eyepatch; emblems: star, cross, chevron, crest/badge, patch. Original designs only; no real brands.
