import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, meshopt, prune, simplify, textureCompress, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';

const src = process.argv[2];
const out = process.argv[3];
const doSimplify = process.argv[4] === 'simplify' || process.argv[4] === 'simplify-hard';
const ratio = process.argv[4] === 'simplify-hard' ? 0.35 : 0.5;
const texSize = parseInt(process.argv[5] || '0', 10);
const texQuality = parseInt(process.argv[6] || '70', 10);

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'io': sharp });

const doc = await io.read(src);
const root = doc.getRoot();
const before = fs.statSync(src).size;
const tris = () => root.listMeshes().flatMap(m => m.listPrimitives())
  .reduce((n, p) => n + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0);
console.log('src bytes', before, 'tris', tris());

await doc.transform(dedup(), weld({ tolerance: 0.0001 }));
if (doSimplify) {
  await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.001 }));
}
if (texSize) {
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texSize, texSize], quality: texQuality }));
}
await doc.transform(prune());
await doc.transform(meshopt({
  encoder: MeshoptEncoder,
  level: 'medium',
  quantizePosition: 14,
  quantizeNormal: 10,
  quantizeTexcoord: 12,
  quantizeWeight: 8,
}));

await io.write(out, doc);
const after = fs.statSync(out).size;
console.log('out bytes', after, 'ratio', (before / after).toFixed(2), 'tris', tris(), 'ext', root.listExtensionsUsed().map(e => e.extensionName).join(','));

