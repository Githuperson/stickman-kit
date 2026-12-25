// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "bald", "beanie", "rainHat", "spikyBig", "quiff", "twinTails", "messy"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional() }).strict(),
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
  z.object({ kind: z.literal("hoodie"), color: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("suit"), color: hex, shirt: hex.optional(), tie: hex.optional() }).strict(),
  z.object({ kind: z.literal("jersey"), color: hex, trim: hex }).strict(),
]);

export const ACCESSORIES = ["crown", "partyHat", "cap", "glasses", "nametag", "moustache", "backpack"] as const;
const accessory = z.object({ kind: z.enum(ACCESSORIES), color: hex.optional(), text: z.string().optional() }).strict();

export const characterDef = z.object({
  /** an imported avatar (public/avatars/<model>/, see scripts/import_avatars.py): its body, clothes and accessories replace the drawn outfit and hair */
  model: z.string().optional(),
  accessories: z.array(accessory).optional(),
  /** text printed on the chest ("BRO", "FALCONS", "32") */
  print: z.object({ text: z.string().max(12), color: hex.optional() }).strict().optional(),
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex }).strict().default({ style: "bald", color: "#000000" }),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional() }).strict(),
  }).strict().default({ torso: { kind: "plain", color: "#888888" }, legs: { color: "#444444" } }),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
