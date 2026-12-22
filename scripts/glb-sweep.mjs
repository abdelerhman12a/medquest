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

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'io': sharp });

const variants = [
  { name: 'r50-e001', ratio: 0.5, error: 0.001, tex: 1024, q: 72 },
  { name: 'r40-e005', ratio: 0.4, error: 0.005, tex: 1024, q: 72 },
  { name: 'r35-e01', ratio: 0.35, error: 0.01, tex: 1024, q: 72 },
  { name: 'r30-e02', ratio: 0.30, error: 0.02, tex: 1024, q: 72 },
  { name: 'r45-e01-t512', ratio: 0.45, error: 0.01, tex: 512, q: 78 },
];

for (const v of variants) {
  const doc = await io.read(src);
  const root = doc.getRoot();
  await doc.transform(dedup(), weld({ tolerance: 0.0001 }));
  await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: v.ratio, error: v.error }));
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [v.tex, v.tex], quality: v.q }));
  await doc.transform(prune());
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeWeight: 8 }));
  const out = `/tmp/v-${v.name}.glb`;
  await io.write(out, doc);
  const tris = root.listMeshes().flatMap(m => m.listPrimitives()).reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
  console.log(v.name, 'bytes', fs.statSync(out).size, 'tris', tris);
}

