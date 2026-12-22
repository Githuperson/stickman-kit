# advert-wives (43.5 s, 12 shots) - "The Men Who Advertised for Wives"
Narration: `script.txt` (voice not shipped; record it or generate it, then run `tools/timing.py` / `words2phrases.py`).
Shows: frontier town built from KayKit + Quaternius + Poly Haven models, three furnished interiors (`room()` helper: cabin, parlour, press office),
12 animal rigs, frontier outfits (`lonely`, `miner1-3`, `cowhand`, `editor`, `newsboy`, `lady`, `lady2`, `bride`, `groom`, `pastor`),
painted newspaper / envelope / photo / heart effect cards, a printing press that animates, mocap-driven walks/dance/write.
`story.js` still uses its own `C()/B()/ST()` offset helpers for effect cards; new stories should use `anchor: 'center' | 'burst' | 'top'` on the FX item instead.
Start it with `bash tools/setup.sh ~/shorts/x advert-wives`.
