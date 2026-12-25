// One-word captions, to the spec measured on the reference (report: editing, captions and audio):
//   white #FCFCFC fill, 4 px black outline, hard black shadow at (+2, +2) with no blur, x-height 36 px, cap height 44 px,
//   baseline at y = 680 of 960 as measured by the analysis; 682 here after matching glyph boxes on two reference frames, centred, never wraps, hard switch on the word's first frame, never blank
//   once speech has started, holds through pauses. All pixel values scale with the frame height.
// Captions are drawn in the DOM above the 3D canvas, so they are never shaken or motion-blurred.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Caption = { w: string; f: number; color?: string }; // text as displayed, first frame
export type Title = { text: string; f0: number; f1: number; color?: string; y?: number; size?: number };
export type CaptionStyle = { color?: string; shoutColor?: string; size?: number; y?: number };

const FONT = "CaptionFont";
// Poppins metrics (units per em 1000): ascender 1050, x-height 548
const EM_PER_XHEIGHT = 1 / 0.548, ASCENT = 1.05;
export const CAPTION_TUNE = { xHeight: 36, baseline: 682, outline: 4, shadow: 2 }; // at 960 px frame height

export const useCaptionFont = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const h = delayRender("caption font");
    const face = new FontFace(FONT, `url(${staticFile("fonts/Poppins-Bold.ttf")})`);
    face.load().then((f) => {
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      setReady(true);
      continueRender(h);
    });
  }, []);
  return ready;
};

const outlined = (text: React.ReactNode, style: React.CSSProperties, color: string, shadow: number) => (
  <>
    <div style={{ ...style, color: "#000", transform: `translate(${shadow}px, ${shadow}px)` }}>{text}</div>
    <div style={{ ...style, color }}>{text}</div>
  </>
);

export const Captions: React.FC<{ captions: Caption[]; titles?: Title[]; style?: CaptionStyle }> = ({ captions, titles, style = {} }) => {
  const frame = useCurrentFrame();
  const { height, width } = useVideoConfig();
  const ready = useCaptionFont();
  let cur: Caption | null = null;
  for (const c of captions) if (c.f <= frame) cur = c; else break;
  if (!ready) return null;
  const k = width / 720, xh = style.size ?? CAPTION_TUNE.xHeight;
  let size = xh * EM_PER_XHEIGHT * k;
  if (cur && cur.w.length * size * 0.56 > width * 0.94) size = (width * 0.94) / (cur.w.length * 0.56); // long phrases shrink to fit
  const baseline = (style.y ?? CAPTION_TUNE.baseline / 960) * height;
  const base = (sz: number, top: number): React.CSSProperties => ({
    position: "absolute", left: 0, width, textAlign: "center", whiteSpace: "pre", top: top - ASCENT * sz - 0.2 * sz, fontFamily: FONT, fontSize: sz, lineHeight: 1.4, fontWeight: 700,
    WebkitTextStroke: `${CAPTION_TUNE.outline * 2 * k * (sz / (CAPTION_TUNE.xHeight * EM_PER_XHEIGHT * k))}px #000`, paintOrder: "stroke fill", letterSpacing: 0,
  });
  return (
    <>
      {(titles ?? []).filter((t) => frame >= t.f0 && frame < t.f1).map((t, i) => {
        const age = frame - t.f0, pop = age >= 6 ? 1 : 0.5 + age / 12;
        const lines = t.text.split("\n"), widest = Math.max(...lines.map((l) => l.length));
        const sz = Math.min((t.size ?? 96) * k, (width * 0.94) / (widest * 0.66));
        return <div key={i} style={{ position: "absolute", inset: 0, transform: `scale(${pop})`, transformOrigin: `50% ${(t.y ?? 0.18) * 100}%` }}>{outlined(t.text, base(sz, (t.y ?? 0.18) * height), t.color ?? "#ffd830", 4 * k)}</div>;
      })}
      {cur ? outlined(cur.w, base(size, baseline), cur.color ?? style.color ?? "#FCFCFC", CAPTION_TUNE.shadow * k) : null}
    </>
  );
};

/** Caption text rules measured on the reference: lowercase (also at sentence starts), no punctuation except
 *  apostrophes, capitals only for "I" and listed names, sound-effect words in ALL CAPS. */
export const captionText = (spoken: string, names: string[] = [], sfx: string[] = []) => {
  const bare = spoken.replace(/[^\p{L}\p{N}'’-]/gu, "").replace(/’/g, "'");
  const low = bare.toLowerCase();
  if (sfx.some((x) => x.toLowerCase() === low)) return bare.toUpperCase();
  const name = names.find((x) => x.toLowerCase() === low);
  if (name) return name;
  if (low === "i" || low.startsWith("i'")) return "I" + low.slice(1);
  return low;
};
