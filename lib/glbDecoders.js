'use client'

// Shared loader hook-up for the candidate meshes in /candidate7.
//
// grab-lite.glb is delivered Meshopt-compressed (EXT_meshopt_compression) with
// KHR_mesh_quantization and EXT_texture_webp, so GLTFLoader must be given the
// Meshopt decoder before it parses. The decoder ships inside three as a module with
// its wasm inlined, so nothing extra is fetched at runtime.
//
// Usage: useLoader(GLTFLoader, '/candidate7/grab-lite.glb', GLB_DECODERS)
// (uncompressed meshes are unaffected: setting a decoder is harmless when the file
// does not declare the extension).
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

export function GLB_DECODERS(loader) {
  if (loader && typeof loader.setMeshoptDecoder === 'function') {
    loader.setMeshoptDecoder(MeshoptDecoder)
  }
  return loader
}

