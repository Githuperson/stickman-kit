"""Optional: borrow the Roblox-style avatars that ship with town-story-engine (real clothing, hair and accessories).

  python scripts/import_avatars.py                  # list what is available
  python scripts/import_avatars.py leo mia ben      # copy those into public/avatars/
  then in cast.json:  "leo": { "model": "leo", "skin": "#f5cdb0" }

The first run downloads https://github.com/CocajolaOffical/town-story-engine into .cache/ (about 300 MB).
Its code is MIT; the avatar clothing and meshes are Roblox items that belong to Roblox and their creators and are
used under Roblox's terms. They stay in your studio: do not commit or redistribute them (.gitignore excludes them).
"""
import json, os, shutil, subprocess, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# a checkout of the engine next to the studio (or two levels up) is used before downloading one
nearby = [os.path.join(os.path.dirname(root), n) for n in ("roblox-3d-kit", "town-story-engine")]
src = os.environ.get("TOWN_ENGINE") or next((p for p in nearby if os.path.isdir(os.path.join(p, "assets", "avatars_classic"))), None) or os.path.join(root, ".cache", "town-story-engine")
if not os.path.isdir(os.path.join(src, "assets", "avatars_classic")):
    print("downloading town-story-engine ...")
    subprocess.run(["git", "clone", "--depth", "1", "https://github.com/CocajolaOffical/town-story-engine", src], check=True)
base = os.path.join(src, "assets", "avatars_classic")
have = sorted(n for n in os.listdir(base) if os.path.exists(os.path.join(base, n, "avatar.json")))
if len(sys.argv) < 2:
    print(f"{len(have)} avatars: " + ", ".join(have)); sys.exit()
names = sys.argv[1:]
if names[:1] == ["--project"]:   # every "model" used by a project's cast.json
    cast = json.load(open(os.path.join(names[1], "cast.json"), encoding="utf-8"))
    names = sorted({c["model"] for c in cast.values() if c.get("model")})
for name in names:
    if name not in have:
        sys.exit(f'unknown avatar "{name}". Known: {", ".join(have)}')
    dst = os.path.join(root, "public", "avatars", name)
    shutil.copytree(os.path.join(base, name), dst, dirs_exist_ok=True)
    d = json.load(open(os.path.join(dst, "avatar.json"), encoding="utf-8"))
    skin = d["parts"].get("Head", {}).get("color") or [0.93, 0.77, 0.66]
    print(f'"{name}": {{ "model": "{name}", "skin": "#' + "".join(f"{round(c * 255):02x}" for c in skin) + '" }')
