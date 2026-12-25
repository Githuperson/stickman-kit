// Imported avatars (town-story-engine format): per-part meshes with their own clothing texture, plus accessory meshes.
// Files live in public/avatars/<name>/ (scripts/import_avatars.py). Parts are in studs with the torso centre at the
// origin; accessories are relative to the centre of the part they are worn on.
import * as THREE from "three";

export type MeshData = { verts: number[][]; normals: number[][]; uvs: number[][]; faces: number[][] };
export type ModelData = {
  parts: Record<string, MeshData & { center: number[]; pivot: number[]; texture?: string; color?: number[] }>;
  accessories?: (MeshData & { part: string; texture?: string; tint?: number[] })[];
};
/** filled by the host before the engine is built: textures load asynchronously */
export const modelTextures = new Map<string, THREE.Texture>();

// Roblox avatars face -Z, ours face +Z: every mesh and centre is turned half a turn about Y
export const turn = (v: number[]) => [-v[0], v[1], -v[2]];
const geometry = (m: MeshData, offset: number[]) => {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(m.verts.length * 3), nor = new Float32Array(m.verts.length * 3), uv = new Float32Array(m.verts.length * 2);
  m.verts.forEach((v, i) => {
    const t = turn(v);
    pos.set([t[0] + offset[0], t[1] + offset[1], t[2] + offset[2]], i * 3);
    nor.set(turn(m.normals[i]), i * 3);
    uv.set([m.uvs[i][0], 1 - m.uvs[i][1]], i * 2);
  });
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(m.faces.flat());
  return g;
};
const material = (url: string | undefined, color?: number[]) => {
  const t = url ? modelTextures.get(url) : undefined;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, map: t ?? null, side: THREE.DoubleSide, alphaTest: t ? 0.35 : 0 });
  if (color) m.color.setRGB(color[0], color[1], color[2], THREE.SRGBColorSpace);
  return m;
};
/** a mesh for one body part, placed relative to `origin` (the joint it hangs from) */
export const partMesh = (name: string, d: ModelData, part: string, origin: number[]) => {
  const p = d.parts[part], c = turn(p.center);
  const m = new THREE.Mesh(geometry(p, [c[0] - origin[0], c[1] - origin[1], c[2] - origin[2]]), material(p.texture ? `avatars/${name}/${p.texture}` : undefined, p.texture ? undefined : p.color));
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
export const accessoryMeshes = (name: string, d: ModelData, part: string, centre: number[]) =>
  (d.accessories ?? []).filter((a) => a.part === part).map((a) => {
    const m = new THREE.Mesh(geometry(a, centre), material(a.texture ? `avatars/${name}/${a.texture}` : undefined, a.tint));
    m.castShadow = true;
    return m;
  });
