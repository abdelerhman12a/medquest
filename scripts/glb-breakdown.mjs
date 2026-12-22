import fs from 'fs';
const p = process.argv[2];
const b = fs.readFileSync(p);
const jl = b.readUInt32LE(12);
const j = JSON.parse(b.slice(20, 20 + jl).toString('utf8'));
const binStart = 20 + jl + 8;
let img = 0;
for (const im of j.images || []) {
  const bv = j.bufferViews[im.bufferView];
  img += bv.byteLength;
  console.log('img', im.name, im.mimeType, bv.byteLength);
}
let mesh = 0, anim = 0, other = 0;
for (const bv of j.bufferViews) {
  let isImg = (j.images || []).some(im => im.bufferView === j.bufferViews.indexOf(bv));
  if (isImg) continue;
  mesh += bv.byteLength;
}
console.log('file', b.length, 'json', jl, 'images', img, 'nonImageBufferViews', mesh);
console.log('verts', j.meshes[0].primitives.map(p => j.accessors[p.attributes.POSITION].count).join(','), 'tris', j.meshes[0].primitives.reduce((n, p) => n + j.accessors[p.indices].count / 3, 0));

