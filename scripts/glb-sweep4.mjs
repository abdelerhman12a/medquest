import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, weld, prune, simplify, textureCompress, reorder } from '@gltf-transform/functions';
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
  { name: 'f-r50', ratio: 0.5, error: 0.001, tex: 1024, q: 70, method: 'FILTER' },
  { name: 'q-r50', ratio: 0.5, error: 0.001, tex: 1024, q: 70, method: 'QUANTIZE' },
  { name: 'f-r40', ratio: 0.40, error: 0.01, tex: 1024, q: 70, method: 'FILTER' },
  { name: 'f-r35', ratio: 0.35, error: 0.01, tex: 1024, q: 70, method: 'FILTER' },
];
for (const v of variants) {
  const doc = await io.read(src);
  const root = doc.getRoot();
  await doc.transform(dedup(), weld({ tolerance: 0.0001 }));
  await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: v.ratio, error: v.error }));
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [v.tex, v.tex], quality: v.q }));
  await doc.transform(prune());
  await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod[v.method] });
  const out = `/tmp/${v.name}.glb`;
  await io.write(out, doc);
  const prim = root.listMeshes()[0].listPrimitives()[0];
  console.log(v.name, 'bytes', fs.statSync(out).size, 'tris', prim.getIndices().getCount() / 3, prim.getAttribute('POSITION').getArray().constructor.name);
}

