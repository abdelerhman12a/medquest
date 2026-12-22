'use client'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

// Case-specific clinical findings rendered on the low-poly patient.
// All geometry is original primitives in Patient-local coordinates
// (patient supine along X: head at -X, feet at +X, y up, z to the sides).
// Depictions are representative educational renderings of the findings
// described in each case vignette - not every patient shows every sign.

function seededRandom(seed) {
  let s = seed + 11
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

// Flat discs scattered deterministically over a small skin patch.
function ScatterSpots({ center, count, rMin, rMax, colors, seed, spread, opacity }) {
  const spots = useMemo(() => {
    const rnd = seededRandom(seed)
    return Array.from({ length: count }, () => ({
      x: center[0] + (rnd() - 0.5) * spread[0],
      y: center[1] + (rnd() - 0.5) * 0.004,
      z: center[2] + (rnd() - 0.5) * spread[1],
      r: rMin + rnd() * (rMax - rMin),
      c: colors[Math.floor(rnd() * colors.length)],
      squash: 0.6 + rnd() * 0.8,
    }))
  }, [center, count, rMin, rMax, seed]) // eslint-disable-line react-hooks/exhaustive-deps
  return spots.map((s, i) => (
    <mesh key={i} position={[s.x, s.y, s.z]} scale={[1, 1, s.squash]}>
      <cylinderGeometry args={[s.r, s.r, 0.004, 10]} />
      <meshStandardMaterial color={s.c} transparent opacity={opacity} roughness={0.95} />
    </mesh>
  ))
}

// Petechiae/purpura: dark red-purple non-blanching spots, some coalescing.
function Purpura({ sites, opacity }) {
  const COLORS = ['#7a2e42', '#5e2438', '#4e1f31']
  return (
    <group>
      {sites.map((s, i) => (
        <ScatterSpots key={i} center={s.at} count={s.count || 6}
          rMin={0.005} rMax={0.017} colors={COLORS} seed={s.seed || i * 31 + 7}
          spread={s.spread || [0.07, 0.06]} opacity={opacity} />
      ))}
    </group>
  )
}

// Rose spots of enteric fever: groups of 5-15 small pink papules (2-8 mm).
// They classically appear on the trunk (covered here by gown/blanket); they are
// also documented on the proximal extremities, so they are shown on the
// proximal arms - the visible, source-supported site on this model.
// (dermnetnz.org/topics/typhoid-fever)
function RoseSpots({ opacity }) {
  const COLORS = ['#e28d95', '#dc7f8a']
  return (
    <group>
      <ScatterSpots center={[-0.44, 0.614, 0.30]} count={5} rMin={0.005} rMax={0.009}
        colors={COLORS} seed={9} spread={[0.07, 0.045]} opacity={opacity} />
      <ScatterSpots center={[-0.44, 0.614, -0.30]} count={4} rMin={0.005} rMax={0.009}
        colors={COLORS} seed={13} spread={[0.07, 0.045]} opacity={opacity} />
    </group>
  )
}

// Fluctuant abscess: inflamed rim, red dome, pointing pus head, gentle throb.
function Abscess({ at, opacity }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 2.8) * 0.06
      ref.current.scale.set(s, 0.62 * s, s)
    }
  })
  return (
    <group position={at}>
      <mesh position={[0, 0.002, 0]}>
        <cylinderGeometry args={[0.055, 0.06, 0.006, 14]} />
        <meshStandardMaterial color="#d4645a" transparent opacity={opacity} roughness={0.9} />
      </mesh>
      <mesh ref={ref} position={[0, 0.018, 0]} scale={[1, 0.62, 1]}>
        <sphereGeometry args={[0.037, 14, 12]} />
        <meshStandardMaterial color="#c0392b" transparent opacity={opacity} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.036, 0]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial color="#eed268" transparent opacity={opacity} roughness={0.6} />
      </mesh>
    </group>
  )
}

// Burn wound with blue-green discharge (Pseudomonas) and darker eschar center.
function BurnPatch({ at, opacity }) {
  return (
    <group position={at}>
      <mesh scale={[1, 1, 0.65]}>
        <cylinderGeometry args={[0.052, 0.055, 0.006, 12]} />
        <meshStandardMaterial color="#3f8f6f" transparent opacity={opacity} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.004, 0]} scale={[1, 1, 0.7]}>
        <cylinderGeometry args={[0.024, 0.026, 0.006, 10]} />
        <meshStandardMaterial color="#274a3c" transparent opacity={opacity} roughness={0.9} />
      </mesh>
      <mesh position={[0.012, 0.006, 0.008]} scale={[1, 1, 0.6]}>
        <cylinderGeometry args={[0.028, 0.028, 0.003, 10]} />
        <meshStandardMaterial color="#7ed4a8" transparent opacity={opacity * 0.55} roughness={0.4} />
      </mesh>
    </group>
  )
}

// Marked bilateral neck swelling ("bull neck") of diphtheria.
function BullNeck({ at = [-0.68, 0.625], dz = 0.10, chin = [-0.70, 0.585, 0], skin, opacity }) {
  return (
    <group>
      <mesh position={[at[0], at[1], dz]}>
        <sphereGeometry args={[0.056, 12, 10]} />
        <meshStandardMaterial color={skin} transparent opacity={opacity} />
      </mesh>
      <mesh position={[at[0], at[1], -dz]}>
        <sphereGeometry args={[0.056, 12, 10]} />
        <meshStandardMaterial color={skin} transparent opacity={opacity} />
      </mesh>
      <mesh position={chin} scale={[1, 0.75, 1.35]}>
        <sphereGeometry args={[0.05, 12, 10]} />
        <meshStandardMaterial color={skin} transparent opacity={opacity} />
      </mesh>
    </group>
  )
}

// Tender enlarged cervical lymph nodes.
function LymphNodes({ skin, opacity }) {
  return (
    <group>
      <mesh position={[-0.665, 0.645, 0.084]}>
        <sphereGeometry args={[0.030, 10, 10]} />
        <meshStandardMaterial color={skin} transparent opacity={opacity} />
      </mesh>
      <mesh position={[-0.665, 0.645, -0.084]}>
        <sphereGeometry args={[0.030, 10, 10]} />
        <meshStandardMaterial color={skin} transparent opacity={opacity} />
      </mesh>
    </group>
  )
}

// Sunken eyes with dark periorbital shadows (severe dehydration).
function SunkenEyes({ opacity }) {
  return (
    <group>
      <mesh position={[-0.832, 0.844, 0.058]} scale={[1, 0.32, 1]}>
        <sphereGeometry args={[0.034, 10, 10]} />
        <meshStandardMaterial color="#8a6350" transparent opacity={opacity * 0.9} roughness={1} />
      </mesh>
      <mesh position={[-0.832, 0.844, -0.058]} scale={[1, 0.32, 1]}>
        <sphereGeometry args={[0.034, 10, 10]} />
        <meshStandardMaterial color="#8a6350" transparent opacity={opacity * 0.9} roughness={1} />
      </mesh>
    </group>
  )
}

// Skin tenting on the dorsum of the hand (poor skin turgor).
function SkinTent({ at, skin, opacity }) {
  return (
    <mesh position={[at[0] + 0.035, at[1] + 0.021, at[2]]} scale={[0.55, 1, 1.6]}>
      <coneGeometry args={[0.016, 0.045, 4]} />
      <meshStandardMaterial color={skin} transparent opacity={opacity} roughness={0.9} />
    </mesh>
  )
}

// Sweat beads on the forehead (diaphoresis).
function Sweat({ opacity }) {
  const BEADS = [
    [-0.928, 0.852, 0], [-0.912, 0.860, 0.046], [-0.912, 0.860, -0.046],
    [-0.898, 0.864, 0.02], [-0.898, 0.864, -0.02],
  ]
  return (
    <group>
      {BEADS.map((b, i) => (
        <mesh key={i} position={b}>
          <sphereGeometry args={[0.0055, 8, 8]} />
          <meshStandardMaterial color="#d9ecff" transparent opacity={opacity * 0.85} roughness={0.15} />
        </mesh>
      ))}
    </group>
  )
}

const SITES_DEFAULT = {
  'forearm-left': [-0.25, 0.612, 0.30],
  'forearm-right': [-0.28, 0.612, -0.30],
  'hand-right': [0.02, 0.612, -0.28],
  'hand-left': [0.02, 0.612, 0.28],
  'foot-left': [0.70, 0.712, 0.14],
  'foot-right': [0.70, 0.712, -0.14],
}

// Coordinates re-anchored to the improved GLB patient on the main-route bed
// (measured from the model's world bounding box and head-region landmarks).
const GLB_FIXED = {
  sweat: [
    [-0.800, 0.845, 0], [-0.785, 0.852, 0.046], [-0.785, 0.852, -0.046],
    [-0.770, 0.856, 0.02], [-0.770, 0.856, -0.02],
  ],
  eyes: { at: [-0.715, 0.805], dz: 0.052 },
  lymph: { at: [-0.620, 0.720], dz: 0.100 },
  bull: { at: [-0.640, 0.715], dz: 0.120, chin: [-0.660, 0.670, 0] },
  rose: [[-0.320, 0.748, 0.21], [-0.320, 0.748, -0.21]],
}

// Findings stay visible after the case ends - they do not magically resolve
// when the player answers correctly.
export default function PatientSigns({ signs = [], skin = '#e8c49a', sites: sitesOverride, glb = false }) {
  const SITES = sitesOverride || SITES_DEFAULT
  const F = glb ? GLB_FIXED : null
  const opacity = 1
  return (
    <group>
      {signs.map((s, i) => {
        switch (s.t) {
          case 'abscess':
            return <Abscess key={i} at={SITES[s.site] || SITES['forearm-left']} opacity={opacity} />
          case 'burn-blue-green':
            return <BurnPatch key={i} at={SITES[s.site] || SITES['forearm-right']} opacity={opacity} />
          case 'purpura': {
            const areas = (s.sites || []).map((name, j) => ({
              at: SITES[name], count: name.startsWith('foot') ? 8 : 4,
              seed: i * 53 + j * 17 + 3,
              spread: name.startsWith('foot') ? [0.06, 0.05] : [0.05, 0.05],
            })).filter(a => a.at)
            return <Purpura key={i} sites={areas} opacity={opacity} />
          }
          case 'rose-spots':
            return <RoseSpots key={i} centers={F ? F.rose : undefined} opacity={opacity} />
          case 'bull-neck':
            return <BullNeck key={i} at={F ? F.bull.at : undefined} dz={F ? F.bull.dz : undefined} chin={F ? F.bull.chin : undefined} skin={skin} opacity={opacity} />
          case 'lymph-nodes':
            return <LymphNodes key={i} at={F ? F.lymph.at : undefined} dz={F ? F.lymph.dz : undefined} skin={skin} opacity={opacity} />
          case 'sunken-eyes':
            return <SunkenEyes key={i} at={F ? F.eyes.at : undefined} dz={F ? F.eyes.dz : undefined} opacity={opacity} />
          case 'skin-tent':
            return <SkinTent key={i} at={SITES[s.site] || SITES['hand-right']} skin={skin} opacity={opacity} />
          case 'sweat':
            return <Sweat key={i} beads={F ? F.sweat : undefined} opacity={opacity} />
          default:
            return null
        }
      })}
    </group>
  )
}

