import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
const prims = root.listMeshes().flatMap(m=>m.listPrimitives());
const tris = prims.reduce((n,p)=>n+(p.getIndices()?p.getIndices().getCount()/3:0),0);
console.log('bytes', fs.statSync(process.argv[2]).size, 'meshes', root.listMeshes().length, 'prims', prims.length, 'tris', tris, 'nodes', root.listNodes().length, 'anims', root.listAnimations().length, 'skins', root.listSkins().length);
for (const t of root.listTextures()) {
  const s = t.getSize?.() || null;
  const img = t.getImage?.();
  console.log('tex', t.getName(), s, 'mime', t.getMimeType(), 'bytes', img?img.byteLength:0);
}
console.log('ext used', root.listExtensionsUsed().map(e=>e.extensionName).join(','));
for (const m of root.listMeshes()) console.log('mesh', m.getName(), m.listPrimitives().length);

