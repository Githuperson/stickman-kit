// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});

const pose1 = (to: Pose, frames = 4): Clip => ({ tracks: Object.fromEntries(Object.entries(to).map(([k, v]) => [k, [{ f: 0, v: 0 }, { f: frames, v, ease: "backOut" }] as Key[]])) });
const sym = (to: Pose): Pose => Object.fromEntries(Object.entries(to).flatMap(([k, v]) => [["L." + k, v], ["R." + k, v]]));
clips.add("shrug", pose1({ ...sym({ shoulderRoll: 48, shoulderPitch: 18 }), headRoll: 9 }));
clips.add("handsOnHead", pose1({ ...sym({ shoulderPitch: 150, shoulderRoll: 38 }), headPitch: 6 }, 3));
clips.add("handsOut", pose1(sym({ shoulderPitch: 70, shoulderRoll: 32 })));
clips.add("point", pose1({ "R.shoulderPitch": 90, "R.shoulderRoll": 6 }, 3));
clips.add("facepalm", pose1({ "R.shoulderPitch": 140, "R.shoulderRoll": -18, headPitch: 22 }, 5));
clips.add("handToChin", pose1({ "R.shoulderPitch": 112, "R.shoulderRoll": -24, headRoll: -7 }, 5));
clips.add("crossArms", pose1(sym({ shoulderPitch: 62, shoulderRoll: -24 }), 5));
clips.add("hug", pose1(sym({ shoulderPitch: 88, shoulderRoll: -12 })));
clips.add("sit", pose1(sym({ hipPitch: 90 }), 1));
clips.add("typing", pose1({ ...sym({ hipPitch: 90, shoulderPitch: 55 }), headPitch: 12 }, 1));
clips.add("slump", pose1({ torsoPitch: 14, headPitch: 20 }, 7));
clips.add("lean", pose1({ torsoPitch: 12, headPitch: -8 }));
clips.add("recoil", pose1({ torsoPitch: -15, ...sym({ shoulderPitch: 48, shoulderRoll: 40 }) }, 3));
clips.add("lieBack", pose1({ torsoPitch: -90, rootY: 0.55 }, 9));
clips.add("faceDown", pose1({ torsoPitch: 90, rootY: 0.55, ...sym({ shoulderPitch: 170 }) }, 8));
clips.add("nod", { tracks: { headPitch: [{ f: 0, v: 0 }, { f: 4, v: 18, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 15, ease: "sine" }, { f: 17, v: 0, ease: "sine" }] } });
clips.add("headShake", { tracks: { headYaw: [{ f: 0, v: 0 }, { f: 3, v: 26, ease: "sine" }, { f: 8, v: -26, ease: "sine" }, { f: 13, v: 20, ease: "sine" }, { f: 18, v: 0, ease: "sine" }] } });
clips.add("jump", { tracks: { rootY: [{ f: 0, v: 0 }, { f: 2, v: -0.2 }, { f: 9, v: 2.2, ease: "easeOutQuad" }, { f: 16, v: 0, ease: "easeInQuad" }, { f: 19, v: -0.15 }, { f: 22, v: 0 }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 9, v: 155, ease: "snap" }, { f: 18, v: 0, ease: "smooth" }]) } });
clips.add("danceLoop", { loop: true, period: 16, tracks: { "L.shoulderPitch": [{ f: 0, v: 40 }, { f: 8, v: 150, ease: "sine" }, { f: 16, v: 40, ease: "sine" }], "R.shoulderPitch": [{ f: 0, v: 150 }, { f: 8, v: 40, ease: "sine" }, { f: 16, v: 150, ease: "sine" }], headRoll: [{ f: 0, v: -9 }, { f: 8, v: 9, ease: "sine" }, { f: 16, v: -9, ease: "sine" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.3, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 0.3, ease: "sine" }, { f: 16, v: 0, ease: "sine" }] } });

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
