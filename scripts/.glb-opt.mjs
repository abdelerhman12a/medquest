// temp helper (not part of the deliverable): size/quality sweep for grab-lite.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, meshopt, prune, simplify, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';

const src = process.argv[2];
const out = process.argv[3];
const ratio = parseFloat(process.argv[4] || '0.35');
const texSize = parseInt(process.argv[5] || '0', 10);
const texQuality = parseInt(process.argv[6] || '60', 10);
const level = process.argv[7] || 'medium';

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'io': sharp });

const doc = await io.read(src);
const root = doc.getRoot();
const tris = () => root.listMeshes().flatMap(m => m.listPrimitives())
  .reduce((n, p) => n + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0);

await doc.transform(dedup(), weld({ tolerance: 0.0001 }));
if (ratio > 0) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.001 }));
if (texSize) await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texSize, texSize], quality: texQuality }));
await doc.transform(prune());
await doc.transform(meshopt({
  encoder: MeshoptEncoder,
  level,
  quantizePosition: 14,
  quantizeNormal: 10,
  quantizeTexcoord: 12,
  quantizeWeight: 8,
}));

await io.write(out, doc);
console.log(out, 'bytes', fs.statSync(out).size, 'tris', tris(), 'ext', root.listExtensionsUsed().map(e => e.extensionName).join(','));

