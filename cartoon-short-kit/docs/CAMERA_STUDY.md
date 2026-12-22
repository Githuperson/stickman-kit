# Camera study: how the reference shorts move the camera (measured at exactly 5 fps)

Source: the five reference shorts in `reference/ricks-clips/` (302 s in total). Method: `tools/camstudy.py` samples each video at **exactly 5 frames per second**
(one measurement per 0.2 s), tracks the background with Lucas-Kanade optical flow + RANSAC (similarity transform) for pan x/y (px at 1080 wide) and zoom (%),
finds transitions with a tone-histogram test (a camera move on one set does not change the histogram; a cut or dissolve does), and merges consecutive trips into one transition.
Raw numbers: `docs/camera_study.json`. Re-run: `python3 tools/camstudy.py reference/ricks-clips --out docs/camera_study`.
At 5 fps a very fast move (a whip, a punch-in) loses tracking, so those steps are counted as transitions, not as moves; treat rates as "typical sustained camera", not peaks.

## What the camera does (all five videos pooled; 101 shots, 3.8 transitions per 10 s)
| What | Measured |
|---|---|
| Time share | **push-in 70 %**, pull-out 17 %, pan 10 %, hold 4 % |
| Push-in speed | median **9.3 % zoom/s** (IQR 5.4-14; p90 22.7) |
| Pull-out speed | median 8.7 %/s (p75 13.3) |
| Pan speed | median 46 px/s at 1080 wide = 0.043 frame-widths/s (p75 0.09, p90 **0.145**) |
| Shot length | median 1.6 s (p25 1.0, p75 3.0, p90 4.8); one transition every ~2.6 s; 1 transition inside the first 3 s |
| Speed inside a move | **near constant** (mean speed / peak speed 0.45-0.5; speed in 10 bins of a long move: .51 .56 .46 .44 .48 .50 .48 .47 .45 **.26**): it does not rise and fall like a bell, it only tapers in the last ~10 % |
| Rests | almost none (4 % of shot time is a hold; the camera is never frozen) |
| Per video, median shot | Prisoner 1.8 s, Spike 1.4, Tree 1.4, Astronauts 2.0, Samurai 3.2 |

## What it looks like (read from 5 fps contact sheets)
- Nearly every shot is a **slow continuous push toward the protagonist** that starts wide (figure ~10 % of the frame height) and ends at a mid close-up (~45 %). It runs for the whole shot, with no stop at the end.
- A **wide establishing frame is shown for about a second**, then the next shot cuts in close (street -> vault).
- **Transitions go through the world**: 3-6-frame crossfades (a ghost of both shots), a whip, or a match on a shape. A long hard-cut list is not the style.
- Pull-outs are used to **reveal a consequence** after a push (the hole under the cell, the street behind the bank).
- Pans appear when a character walks: the camera drifts after him at walking pace, never faster than ~0.15 frame-widths/s.
- No shakes, no rolls, no sudden zooms inside a shot.

## How to use it in this kit
```js
import { camChain, CAMSTUDY } from './motion.js';            // CAMSTUDY = { push: 9.3, pull: 8.7, pan: 0.043, taper: 0.12, share: {...} }
const CAMS = { cabin: { start: { pos: [x, y, z], look: [x, y, z], fov: 42 }, segs: [{ b: 205, move: 'push', pct: 8, drift: [0.012, 0] }] } };
export const camAt = (f) => { const S = shotAt(f), c = CAMS[S.id]; return camChain(f, c.start, c.segs, S.a); };
```
- `move`: `'push'` (dolly toward the look point), `'pull'` (away), `'pan'` (sideways only). `pct` = zoom %/s, default 9.3 push / 8.7 pull. `drift: [right, up]` in frame-widths per second.
- Constant speed, easing out only over the last 12 % of the LAST segment of a shot (`taper`). Chain segments for push-then-pull; end a push with `taper` before reversing (a direct reversal is a sudden zoom).
- Recipe per shot: **start wide on the setting, push 5-14 %/s toward the protagonist, ease out at the cut.** Use 22 %/s only for a hero establishing push, a pull of 15-20 %/s for the reveal after the payoff, and a pan only to follow walking (<= 0.145 fw/s: slow the walkers, or move the camera farther back, instead of panning faster).
- Mix per video: about 7 of 10 shots push, 2 pull, 1 pans, almost none hold. `node camcheck.mjs` prints each shot's kind and rate at 5 fps and the time share next to these numbers, and warns outside 3-25 %/s.
- Transitions: prefer a short dissolve or a move through the world to a stack of hard cuts. (The engine has hard cuts and `flash`; a dissolve transition is still a to-do.)
- Not copied: their characters, shots, scripts, gags. Only HOW the camera behaves.

## Caveats
Five videos, one channel, one tracker. Sustained rates are solid; the shot-length numbers include some sub-shots where a dissolve confused the histogram test, so the true median shot is probably a little longer than 1.6 s.
