#!/usr/bin/env bash
# New short project:  bash tools/setup.sh <project_dir> [example]     example = wishing-well (default) | soldier
# Fully offline: three.js r160, loaders, the CC0 puppet skeleton + mocap clips and a CC0 building set are all in the kit.
# Needs: node >= 22.6, python3 + numpy + Pillow, ffmpeg, Playwright Chromium.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; EX="${2:-wishing-well}"
mkdir -p "$P/web" "$P/work" "$P/stills" "$P/out"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
cp -r "$KIT"/lib "$P/web/lib"
cp "$KIT/example/$EX/story.js" "$P/web/story.js"   # starting point: rewrite for the new story
cp "$KIT/example/$EX/audio.py" "$P/audio.py"       # starting point: rewrite the cue table
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$KIT"/tools/finish.sh "$P/"
# toon base: the Pen / head / face library (MIT, mromidev/claude-animated-shorts), types stripped with Node's built-in stripper
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$KIT/vendor/toon.ts','utf8'),{mode:'transform'}))"
cat "$P/web/toonbase.js" "$P/web/wear.js" "$P/web/roman.js" > "$P/web/toon.js"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
mkdir -p "$P/docs"; cp "$KIT"/templates/*.md "$P/docs/"; cp "$KIT/docs/GATE.md" "$KIT/docs/STYLE_NUMBERS.md" "$KIT/docs/CAMERA_STUDY.md" "$P/docs/"
[ -e "$P/channel.md" ] || cat > "$P/channel.md" <<'CH'
# Channel concept (fill this in once, reuse for every short)
- My thing, in a few words:
- Repeatable idea (same idea + new object / same character + new adventure):
- Title skeleton (a question, never the answer):  e.g. "Why he ..." / "How a ... becomes ..."
- Narrator voice (NOT the default deep documentary one) and language:
- What I change vs everyone else (look, character, setting, voice):
- Series question for the end card (optional):  e.g. "What should he escape next?"
- Mute test: hide the name and sound, is it still recognisably mine?
CH
echo "ready: $P   (after editing the cast: cat web/toonbase.js web/wear.js web/roman.js > web/toon.js)"
