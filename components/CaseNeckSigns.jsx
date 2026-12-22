'use client'
// Neck-region 3D signs for the shared improved patient mesh (public/candidate7/grab-lite.glb).
// Anchors are the world-space landmarks already measured for this mesh in
// components/PatientSigns.jsx (GLB_FIXED): enlarged nodes near [-0.620, 0.720] and the
// bull-neck swelling around [-0.640, 0.715], with Z as the lateral axis of the lying body.
// Soft, non-graphic swelling hints taken from the case text only - not validated anatomy,
// and nothing is diagnosed from them.
const TONES = { flushed: '#dfa189', pale: '#dcc8b6', dusky: '#b98d84' }

export default function CaseNeckSigns({ presentation }) {
  const p = presentation || {}
  const signs = Array.isArray(p.signs) ? p.signs : []
  const tone = TONES[p.skin] || '#e2bd9c'
  const hasNodes = signs.some((s) => s && s.t === 'lymph-nodes')
  const hasBull = signs.some((s) => s && s.t === 'bull-neck')
  if (!hasNodes && !hasBull) return null
  return (
    <group>
      {hasNodes ? (
        <group>
          <mesh position={[-0.620, 0.720, 0.100]}>
            <sphereGeometry args={[0.030, 12, 12]} />
            <meshStandardMaterial color={tone} roughness={0.95} transparent opacity={0.9} />
          </mesh>
          <mesh position={[-0.620, 0.720, -0.100]}>
            <sphereGeometry args={[0.030, 12, 12]} />
            <meshStandardMaterial color={tone} roughness={0.95} transparent opacity={0.9} />
          </mesh>
        </group>
      ) : null}
      {hasBull ? (
        <group>
          <mesh position={[-0.640, 0.715, 0.120]}>
            <sphereGeometry args={[0.056, 14, 12]} />
            <meshStandardMaterial color={tone} roughness={0.95} transparent opacity={0.88} />
          </mesh>
          <mesh position={[-0.640, 0.715, -0.120]}>
            <sphereGeometry args={[0.056, 14, 12]} />
            <meshStandardMaterial color={tone} roughness={0.95} transparent opacity={0.88} />
          </mesh>
          <mesh position={[-0.660, 0.670, 0]} scale={[1, 0.75, 1.35]}>
            <sphereGeometry args={[0.050, 14, 12]} />
            <meshStandardMaterial color={tone} roughness={0.95} transparent opacity={0.88} />
          </mesh>
        </group>
      ) : null}
    </group>
  )
}

