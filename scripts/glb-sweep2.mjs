import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, meshopt, prune, simplify, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';

const src = 'public/candidate7/grab-lite.glb';
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'io': sharp });

const variants = [
  { name: 'A', ratio: 0.45, error: 0.01, tex: 1024, q: 70, qp: 12, qt: 10, qn: 8, qw: 8 },
  { name: 'B', ratio: 0.45, error: 0.01, tex: 1024, q: 70, qp: 14, qt: 10, qn: 8, qw: 8 },
  { name: 'C', ratio: 0.40, error: 0.005, tex: 1024, q: 66, qp: 12, qt: 10, qn: 8, qw: 8 },
];
for (const v of variants) {
  const doc = await io.read(src);
  const root = doc.getRoot();
  await doc.transform(dedup(), weld({ tolerance: 0.0001 }));
  await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: v.ratio, error: v.error }));
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [v.tex, v.tex], quality: v.q }));
  await doc.transform(prune());
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: v.qp, quantizeNormal: v.qn, quantizeTexcoord: v.qt, quantizeWeight: v.qw }));
  const out = `/tmp/q-${v.name}.glb`;
  await io.write(out, doc);
  const tris = root.listMeshes().flatMap(m => m.listPrimitives()).reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
  console.log(v.name, 'bytes', fs.statSync(out).size, 'tris', tris);
}

