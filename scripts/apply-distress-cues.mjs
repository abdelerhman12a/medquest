import fs from 'node:fs'

const F = 'components/FullCodeModel.jsx'
const C = 'app/chart/[chartId]/chart-client.jsx'
let f = fs.readFileSync(F, 'utf8')
let c = fs.readFileSync(C, 'utf8')
const log = []

function rep(src, from, to, tag) {
  if (!src.includes(from)) throw new Error('MISS: ' + tag)
  log.push('ok ' + tag)
  return src.replace(from, to)
}

f = rep(
  f,
  `const SKIN_MAT = /^(ElliotDiffuse|ElliotTransparentMaterial|ClaireDiffuse|ClaireTransparentMaterial)/i`,
  `const SKIN_MAT = /^(ElliotDiffuse|ElliotTransparentMaterial|ClaireDiffuse|ClaireTransparentMaterial)/i
// beads of sweat, laid out over the forehead in world axes (he lies supine, face to +Y)
const SWEAT_OFFSETS = [
  [-0.05, 0.062, 0.012], [-0.026, 0.072, 0.03], [0.002, 0.076, 0.008],
  [0.03, 0.07, 0.028], [0.052, 0.06, 0.006], [-0.014, 0.07, -0.026],
  [0.02, 0.066, -0.03], [-0.042, 0.05, 0.04],
]`,
  'sweat offsets',
)

f = rep(
  f,
  `    if (head[0]) {
      const p = new THREE.Vector3()
      head[0].getWorldPosition(p)
      setHeadPos([p.x, p.y, p.z])
    }`,
  `    headBone.current = head[0] || null`,
  'head bone ref',
)

f = rep(
  f,
  `  useFrame(() => {
    const g = beads.current
    if (!g) return
    // a wrong order leaves him sweating; the beads fade in with the same signal
    const d = clamp01(distress)
    g.visible = d > 0.22 && headPos !== null
    if (!g.visible) return
    g.children.forEach(c => {
      if (c.material) c.material.opacity = 0.35 + 0.5 * d
    })
  })`,
  `  useFrame(() => {
    const g = beads.current
    const bone = headBone.current
    if (!g || !bone) return
    // sweat sits on his forehead wherever the settle put the body
    bone.getWorldPosition(beadTmp.current)
    g.position.copy(beadTmp.current)
    const d = clamp01(distress)
    g.visible = d > 0.22
    if (!g.visible) return
    g.children.forEach(bead => {
      if (bead.material) bead.material.opacity = 0.3 + 0.55 * d
    })
  })`,
  'bead useFrame',
)

f = rep(
  f,
  `  return (
    <group ref={group} visible={ready}>
      <primitive object={body.gltf.scene} />
    </group>
  )
}`,
  `  return (
    <>
      <group ref={group} visible={ready}>
        <primitive object={body.gltf.scene} />
      </group>
      <group ref={beads} visible={false}>
        {SWEAT_OFFSETS.map((o, i) => (
          <mesh key={i} position={o}>
            <sphereGeometry args={[0.008, 10, 10]} />
            <meshStandardMaterial color="#e6f4ff" roughness={0.06} metalness={0.2} transparent opacity={0.6} />
          </mesh>
        ))}
      </group>
    </>
  )
}`,
  'bead render',
)

f = rep(
  f,
  `export default function FullCodeModel({
  patient = 'male',
  mode = 'patient',
  heightM = 1.75,
  onStatus,
  className,
}) {`,
  `export default function FullCodeModel({
  patient = 'male',
  mode = 'patient',
  heightM = 1.75,
  onStatus,
  className,
  distress = 0,
}) {`,
  'props',
)

f = rep(
  f,
  `        <WardBay />
        <BedPatient bodyUrl={model.url} heightM={heightM} onStatus={onStatus} />`,
  `        <WardBay distress={distress} />
        <BedPatient bodyUrl={model.url} heightM={heightM} onStatus={onStatus} distress={distress} />`,
  'pass distress',
)

c = rep(
  c,
  `const VERB_COPY = {`,
  `// The same vitals the engine just wrote, folded into one 0..1 bedside signal, so a wrong
// treatment shows up on the patient (flush, sweat, alarm screen) and not only in the note.
function patientDistress(open) {
  const v = open?.state?.vitals
  if (!v) return 0
  const parts = [
    (v.hr - 96) / 34,
    (v.rr - 19) / 12,
    (v.temp - 37.6) / 2.4,
    (96 - v.spo2) / 6,
    (100 - v.bpSys) / 22,
  ]
  const raw = Math.max(...parts)
  return Math.max(0, Math.min(1, (raw - 0.3) / 0.6))
}

const VERB_COPY = {`,
  'distress helper',
)

const fm = c.match(/<FullCodeModel[\s\S]*?\/>/)
if (!fm) throw new Error('MISS: FullCodeModel usage in chart-client')
log.push('found usage: ' + fm[0].replace(/\s+/g, ' '))
if (!fm[0].includes('distress=')) {
  const next = fm[0].replace('<FullCodeModel', '<FullCodeModel\n            distress={patientDistress(open)}')
  c = c.replace(fm[0], next)
  log.push('ok inject distress prop')
}

fs.writeFileSync(F, f)
fs.writeFileSync(C, c)
console.log(log.join('\n'))

