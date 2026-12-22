# The single gate (fill for every look-check sheet and for the final, before the user sees it)
Adapted from WinkLore/ricksclips-style-shorts (MIT). One row without evidence, or one failed row = not shown. Evidence = a number, a crop or a strip, never "looks fine".
Copy this table into `work/gate_<shot>.md`. Rows marked [auto] are proven by a tool in this kit.

| # | What | How it is proven | Evidence |
|---|---|---|---|
| **Cards and acting** | | | |
| 1 | Faces to camera, nobody cut off or covered, caption zone free, figure 25-50 % of frame height in story shots (34-44 % dialogue) | [auto] `framecheck.mjs` + measure on the still | |
| 2 | Nothing floats or goes through anything; feet planted; hands that hold things hold them | [auto] `framecheck.mjs` (cards-overlap, camera-inside-model) + crops of feet/hands | |
| 3 | Skeleton sane: no crossed arms by mistake, no inverted elbow, no sliding foot | strip every 0.5 s | |
| 4 | Gestures have anticipation / action / settle; >= 2 characters change pose each second; no statues, no trembling | strip + count per second | |
| 5 | Others react 6-9 f after the key action; gags and exaggerations read | frame of the gag | |
| 6 | Varied faces: same uniform, different faces; two neighbours never identical | row of faces | |
| **Camera** | | | |
| 7 | Smooth: one bell per move, never dead (<= 13 f), no shakes, no sudden zooms (max one 1-frame accent on a real impact) | [auto] `camcheck.mjs` PASS | |
| 8 | Angle with intention (low = threat/feat, high = place, eye height = reaction); every move has a reason | one line per move | |
| 9 | Motion amount: every window >= reference p10; first 3 s >= the median; frame 0 already moving | [auto] `still_frame.py` on a draft render, FAILS 0 | |
| 10 | Something new to look at every 1-1.5 s | second-by-second table | |
| **Set, colour and light** | | | |
| 11 | Colour: L50 >= 52, chroma p90 >= 52, shadows violet not grey/blue-black, no purple walls (docs/STYLE_NUMBERS.md) | Lab percentiles of the still | |
| 12 | Depth: framing foreground only if real, lit figure, lighter cooler background | side by side | |
| 13 | 6-10 small details per shot; nothing empty; story object recognisable even small | list per shot | |
| **Voice and story** | | | |
| 14 | Hook (first 3 s): frame 0 mid-action, one protagonist, readable at phone size; hook line passes `hookcheck.py` | [auto] hookcheck + still | |
| 15 | Every beat on its word (+-2 f; reactions 0-3 f BEFORE the word); you see what you hear | beat offsets from `wordframes.py` | |
| 16 | Mute test: in 1 s you know what happens and what is at stake | mute the draft | |
| 17 | Every turn, gesture, zoom and effect has a reason in the scene | one line per beat | |
| 18 | Loop (optional): last frame matches frame 0 | pair of frames | |
| 19 | All notes in `NOTES.md` checked | tick list | |
| 20 | Looked at the motion strip yourself, and said honestly where it still loses | note in the progress log | |
