#!/usr/bin/env python3
"""Find a sound effect by keyword.   python3 sfxfind.py bonk            -> matching files (path relative to lib/sfx, length in s)
   python3 sfxfind.py wood hit --max 3.0     all words must match the file name OR its tags;  --dir cartoon  limits to a folder
   python3 sfxfind.py --list                 folders and how many files each
In audio.py use:  sample('cartoon/bonk.ogg', pitch)   (path relative to lib/sfx; folders: root=Kenney impact/RPG, jingles, interface, digital, scifi, uiaudio, cartoon, ambience)"""
import json, os, re, sys
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib", "sfx"); idx = json.load(open(os.path.join(L, "index.json")))
TAGS = {  # name stem -> extra search words
 "impactWood": "wood wooden hit knock thump", "impactPlank": "wood plank board hit", "impactMetal": "metal clang hit", "impactBell": "bell ring", "impactGlass": "glass smash tink",
 "impactSoft": "soft thud pillow punch hit", "impactPunch": "punch fist hit fight", "impactTin": "tin can clink", "impactPlate": "plate dish ceramic", "impactMining": "mining pick rock hit pickaxe", "impactGeneric": "generic hit",
 "footstep": "walk step steps", "bookFlip": "book page paper turn", "bookOpen": "book open", "bookClose": "book close", "bookPlace": "book set down", "cloth": "cloth fabric rustle", "creak": "creak wood door old",
 "doorOpen": "door open", "doorClose": "door close shut", "handleCoins": "coins money gold", "chop": "chop axe cut wood", "knifeSlice": "knife slice cut", "drawKnife": "knife sword draw unsheathe", "metalLatch": "latch lock", "metalPot": "pot pan cook",
 "jingles": "jingle sting stinger fanfare short musical", "click": "click button ui", "switch": "switch toggle ui", "rollover": "hover ui", "mouseclick": "mouse click ui",
 "laser": "laser shoot zap pew", "zap": "zap electric", "powerUp": "power up level rise", "phaserDown": "power down fall", "phaserUp": "rise", "spaceTrash": "junk debris noise", "pepSound": "pep chirp happy", "phaseJump": "jump bounce boing",
 "explosion": "explosion boom blast", "force_field": "shield hum force field", "slime": "slime goo gloop squelch", "engine": "engine motor hum", "thruster": "thruster rocket fire", "computer_noise": "computer beep boop tech",
 "bong": "bong gong low", "confirmation": "confirm success ok yes", "error": "error no wrong buzz", "question": "question what huh", "scratch": "scratch scribble", "glitch": "glitch static", "pluck": "pluck", "tick": "tick clock", "drop": "drop fall plop",
 "boing": "boing bounce spring cartoon", "slide_whistle": "slide whistle cartoon fall rise", "fall_whistle": "falling whistle cartoon drop plummet", "bonk": "bonk head hit cartoon", "splat": "splat splash squish cartoon", "squeak": "squeak toy mouse",
 "honk": "honk horn clown car", "tada": "tada ta-da reveal success", "sad_trombone": "sad trombone fail wah", "wah_wah": "fail sad wah", "record_scratch": "record scratch stop freeze what", "rimshot": "rimshot joke ba dum tss", "drum_roll": "drum roll suspense",
 "cuckoo": "cuckoo clock", "snore": "snore sleep zzz", "gulp": "gulp swallow nervous", "gasp": "gasp shock surprise", "sigh": "sigh tired", "sneeze": "sneeze achoo", "whoosh": "whoosh swoosh move fast pass", "swish_blade": "swish sword blade swing",
 "sparkle": "sparkle magic glitter twinkle", "power_down": "power down fail", "ratchet": "ratchet crank wind", "camera_shutter": "camera photo shutter click", "stamp_thunk": "stamp approve reject thunk", "cash_register": "cash register money ka-ching shop",
 "ding": "ding bell reveal ping", "alarm_bell": "alarm bell warning", "gong": "gong dramatic", "bell_church": "church bell toll wedding", "fart_whoopee": "whoopee cushion fart", "heartbeat": "heart beat tension", "applause": "applause clap cheer crowd",
 "laugh_track_murmur": "audience laugh murmur crowd", "crash_pile": "crash pile collapse clatter", "cymbal_crash": "cymbal crash", "thud_big": "thud big heavy fall", "stomp": "stomp foot heavy", "tiptoe": "sneak tiptoe quiet", "run_cartoon": "run scramble cartoon feet",
 "zip_up": "zip up fast", "zip_down": "zip down fast", "rubber": "rubber stretch snap elastic", "cork_pop": "cork pop bottle", "pop": "pop bubble", "bloop": "bloop blip water", "bubbles": "bubbles underwater", "kazoo": "kazoo silly", "clown_horn": "clown horn silly",
 "wind": "wind air weather", "rain": "rain storm weather", "river": "river stream water", "ocean": "ocean sea waves", "crowd": "crowd people murmur market", "town_hum": "town city street background", "night_hush": "night quiet", "crickets": "crickets night insects",
 "fire_crackle": "fire campfire crackle", "birds": "birds morning forest", "thunder": "thunder storm rumble", "machine_hum": "machine factory hum"}
def tags(rel):
    stem = re.sub(r"[_]?\d+(\.ogg)?$", "", os.path.splitext(os.path.basename(rel))[0]); stem = re.sub(r"_(light|medium|heavy)$", "", stem)
    t = [v for k, v in TAGS.items() if stem.startswith(k) or rel.startswith(k)]
    return " ".join(t) + " " + rel.replace("/", " ").replace("_", " ").lower()
a = sys.argv[1:]
if not a or a[0] in ("-h", "--help"): print(__doc__); sys.exit(0)
if "--list" in a:
    c = {}
    for r in idx: d = r.split("/")[0] if "/" in r else "(root: Kenney impact/RPG)"; c[d] = c.get(d, 0) + 1
    for d, n in sorted(c.items()): print(f"{n:4d}  {d}")
    sys.exit(0)
mx = 999.0; dr = None
if "--max" in a: i = a.index("--max"); mx = float(a[i + 1]); del a[i:i + 2]
if "--dir" in a: i = a.index("--dir"); dr = a[i + 1]; del a[i:i + 2]
hits = [(r, d) for r, d in idx.items() if all(w.lower() in tags(r) for w in a) and d <= mx and (dr is None or r.startswith(dr + "/"))]
for r, d in sorted(hits)[:60]: print(f"{d:5.2f}s  {r}")
print(f"{len(hits)} match(es)" + (" (first 60 shown)" if len(hits) > 60 else ""))
