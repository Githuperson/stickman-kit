# Story-short toolkit: the fast path, the Roblox-short look, and what was added

Read this whenever a video should look like a bright Roblox-style story short (coins and counters over heads, school
halls, town streets, zombie chases), and for the automatic staging. Everything here works with the rest of the engine.

## Fast path: plan.json instead of hand-written shots
Write `projects/<name>/plan.json` (format at the top of `scripts/plan.py`; three complete examples in
`projects/town_money`, `projects/word_limit`, `projects/zombie_bus`), then:
```
python scripts/plan.py projects/<name> --script          # script.txt from the beats
python scripts/tts.py projects/<name>                    # or the user's recording + scripts/align.py
python scripts/plan.py projects/<name>                   # story.json, cuts timed on the voice
npx tsx scripts/build-video.ts projects/<name>
npx tsx scripts/frame-check.ts projects/<name>           # fix every shot it lists
npx tsx scripts/storyboard.ts projects/<name>            # then render the board and LOOK at it
```
`plan.py` gives automatic coverage (a cut at least every 2.2 s, varied shot sizes, follow shots on walkers). Set a
beat's `shots` where the automatic choice is weak. Edit `plan.json`, never the generated `story.json`; for anything the
plan cannot express, hand-write `story.json` as in `story-format.md`. The approval gates in SKILL.md still apply.

## Voice
`scripts/tts.py`: `--engine edge` (default, free neural voices; sends the script to Microsoft's speech service, so say
so first), `flite` (offline robot voice for timing drafts), `silent`. A recorded or paid voice still goes through
`align.py`.

## Sets (besides the original nine)
| id | place | useful `setParams` |
|---|---|---|
| `suburb` | pavement, road, row of houses | |
| `road` | standing on the road, looking down it (chases, hordes, vehicles) | |
| `backyard` | lawn and wooden fence | |
| `school` | school front | `sign`, `wall` |
| `playground` | slide, trees | `sign` |
| `hallway` | lockers, doors, bunting | `lockers`, `wall` |
| `classroom` | desks, board | `sign` (board text), `wall` |
| `office` | shelves, window | `wall` |
| `gym` | court floor, bleachers, banner | `sign` |
| `auditorium` | stage, red curtain, balloons | `sign` |
| `bedroom`, `livingRoom` | furnished rooms | `wall`, `sign` |
| `partyRoom` | balloon arch, banner | `sign`, `wall` |
| `busInside` | aisle and seats | |
| `track` | running track | `sign` |
| `court` | basketball court | |
| `plaza` | bank with columns and dome | `sign` |
| `studio` | plain floor, for inserts | `floor` |

Every one also takes `setParams.items`. Rooms are open toward +Z: keep the camera on that side.

## Props (`items` on a shot, a plan scene or a beat)
`{ "kind", "pos": [x, z] or [x, y, z], "to": [...] (moves over the shot), "yaw", "scale", "color", "text", "w", "h" }`
Kinds: bus, car, truck, bike (vehicles face +X); house, building, bank; tree, blossomTree, bush, hedge, fence,
chainFence, lamp, mailbox; table, chair, desk, teacherDesk, bed, sofa, wardrobe, shelf, locker, board, banner, poster,
scoreboard, window, door, busSeat; balloonArch, balloons, bunting, pancakes, cake, phone, boxes, trampoline, slide,
hoop, ball, podium, stage, bleachers. New ones go in `src/engine/props/index.ts`.

## Looks
`SUNNY` (saturated day with clouds), `BRIGHT_ROOM`, `SUNSET`, `DUSK_GREEN` (overcast, uneasy), `NIGHT_BLUE`.

## Characters
- hair: also `spikyBig`, `quiff`, `twinTails`, `messy`
- torso: also `hoodie` {color, trim}, `suit` {color, shirt, tie}, `jersey` {color, trim}
- `"print": { "text": "BRO", "color": "#ff5a50" }` on the chest
- `"accessories": [{ "kind": "crown" | "partyHat" | "cap" | "glasses" | "nametag" | "moustache" | "backpack", "color", "text" }]`
- zombies: green `skin` (`#9cc47a`) with face `dead`; crowd palette `zombie` (also `town`, `school`)

### Imported Roblox avatars (optional, closest to the real look)
`python scripts/import_avatars.py` lists 33 avatars from town-story-engine; `... leo mia` copies them into the studio.
Then `"leo": { "model": "leo", "skin": "#f5cdb0" }` in cast.json. The drawn face stays, so expressions work. The
items belong to Roblox and their creators: tell the user, keep them out of git, and use them under Roblox's terms.

## Faces and gestures added
Faces: `dead`, `crying`, `sobbing`, `shocked`, `panic`, `evilGrin`, `trollGrin`.
Clips: shrug, handsOnHead, handsOut, point, facepalm, handToChin, crossArms, hug, sit, typing, slump, lean, recoil,
lieBack, faceDown, nod, headShake, jump, danceLoop. Actor fields: `bounce` (a hop on each new expression), `y`
(height: sitting on something, on a stage), `scale`.

## Over-head tags (`actors[].tags`)
`{ "style": "ring" | "burst" | "crown" | "big" | "coins" | "emote", "text", "color", "word" or "f", "untilWord" }`
ring = counter badge, burst = alarm badge, crown = ranking banner, big = large words, coins = "+$1" with coins.
In plan.json: `{"who": "zed", "do": "tag", "style": "ring", "text": "100", "at": "w3"}`; ring, burst and crown stay on
the character until replaced.

## Big titles and caption styles
- Shot `"title": "PLAN 3"` or `{ "text", "color", "y", "word", "size" }`.
- Story or plan `"captionStyle": { "mode": "word" | "phrase", "color", "shoutColor", "size" (x-height, default 36), "y" (0..1) }`.
  Words written in CAPITALS in the script are shouted: they keep their capitals and take `shoutColor`.

## Frame size
Default is now 720 x 1280 (9:16). Add `"width": 720, "height": 960` for the original 3:4 style (the measured camera
recipes and `long-story-example.py` were made for 3:4; check framing with `frame-check.ts` when mixing).
