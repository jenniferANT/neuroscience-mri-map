// Makes data/brain-points.bin: a point cloud of the brain surface (pial-ish) and the
// white-matter surface, sampled from the MNI152 template. Run once: node scripts/brain-points.mjs
// Format: Uint16 nOuter, Uint16 nWM, then (nOuter+nWM) × 3 Uint8 (x,y,z quantised over the box below).
import { gunzipSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";

const b = gunzipSync(readFileSync(new URL("../data/mni152.nii.gz", import.meta.url)));
const X = b.readInt16LE(42), Y = b.readInt16LE(44), Z = b.readInt16LE(46), off = b.readFloatLE(108);
const sx = b.readFloatLE(280), ox = b.readFloatLE(292), oy = b.readFloatLE(308), oz = b.readFloatLE(324);
const v = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) ? 0 : b[off + x + X * (y + Y * z)];
const edge = (x, y, z, t) => v(x, y, z) > t && (v(x + 2, y, z) <= t || v(x - 2, y, z) <= t || v(x, y + 2, z) <= t || v(x, y - 2, z) <= t || v(x, y, z + 2) <= t || v(x, y, z - 2) <= t);

let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const outer = [], wm = [];
for (let z = 0; z < Z; z += 2) for (let y = 0; y < Y; y += 2) for (let x = 0; x < X; x += 2) {
  if (edge(x, y, z, 40)) outer.push([x, y, z]);
  else if (edge(x, y, z, 185)) wm.push([x, y, z]);
}
const pick = (a, n) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r.slice(0, n); };
const A = pick(outer, 15000), B = pick(wm, 7000);
// MNI mm box: x -80..80, y -115..85, z -75..95 → 0..255
const q = (mm, lo, hi) => Math.max(0, Math.min(255, Math.round((mm - lo) / (hi - lo) * 255)));
const buf = Buffer.alloc(4 + (A.length + B.length) * 3);
buf.writeUInt16LE(A.length, 0); buf.writeUInt16LE(B.length, 2);
let p = 4;
for (const [x, y, z] of A.concat(B)) {
  buf[p++] = q(x * sx + ox, -80, 80); buf[p++] = q(y * sx + oy, -115, 85); buf[p++] = q(z * sx + oz, -75, 95);
}
writeFileSync(new URL("../data/brain-points.bin", import.meta.url), buf);
console.log("outer", outer.length, "→", A.length, " wm", wm.length, "→", B.length, " bytes", buf.length);
