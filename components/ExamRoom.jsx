'use client'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'
import { Box3, Vector3 } from 'three'
import { OrbitControls } from '@react-three/drei'
import PatientSigns from './PatientSigns'
import CaseNeckSigns from './CaseNeckSigns'
import CasePatientFigure from './CasePatientFigure'
import SceneErrorBoundary from './SceneErrorBoundary'
import { Patient as GrabPatient } from './CaseAdaptedPatient'
import { ADULT_HEIGHT_M, heightForAgeYears } from '../lib/heightForAge'

// All geometry is original, built from primitives. No external assets.

function Wall({ position, rotation, color }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[12, 4.2]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function Bed({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]}><boxGeometry args={[2.3, 0.14, 1.05]} /><meshStandardMaterial color="#9fb4d8" /></mesh>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[2.2, 0.12, 0.95]} /><meshStandardMaterial color="#dfe9fb" /></mesh>
      <mesh position={[-1.0, 0.63, 0]}><boxGeometry args={[0.42, 0.13, 0.66]} /><meshStandardMaterial color="#f2f5fb" /></mesh>
      <mesh position={[-1.0, 0.60, 0]}><boxGeometry args={[0.46, 0.06, 0.7]} /><meshStandardMaterial color="#dbe4f2" /></mesh>
      {[[-1, -0.45], [-1, 0.45], [1, -0.45], [1, 0.45]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.18, z]}><cylinderGeometry args={[0.04, 0.04, 0.4, 8]} /><meshStandardMaterial color="#5a6c8f" /></mesh>
      ))}
      <mesh position={[1.18, 0.7, 0]}><boxGeometry args={[0.06, 0.7, 1.0]} /><meshStandardMaterial color="#7e93bd" /></mesh>
    </group>
  )
}

function Patient({ position, condition, presentation, rr }) {
  // Low-poly prototype figure, supine on the bed (head at -X). The case-specific
  // clinical presentation drives skin tone, posture, face and visible findings;
  // `condition` stays the narrative status layer (blanket color, deterioration).
  const p = presentation || {}
  const SKIN_TONES = { flushed: '#e9a587', pale: '#d8c6b4', dusky: '#c9a190' }
  const tone = SKIN_TONES[p.skin] || null
  const skin = condition > 0.66 ? '#d99a8a' : tone || (condition > 0.33 ? '#e3b08a' : '#e8c49a')
  const blanket = condition > 0.66 ? '#b03a4e' : condition > 0.33 ? '#c98f3f' : '#3f9e6e'
  const gown = '#a9c8e8'
  const hair = '#3a2c22'
  const face = p.face || null
  const posture = p.posture || 'supine'
  const cachexia = !!p.cachexia
  const shivering = !!p.shivering
  const build = p.build === 'child' ? heightForAgeYears(p.ageYears) / ADULT_HEIGHT_M : 1
  const armR = cachexia ? 0.040 : 0.052
  const shoulderR = cachexia ? 0.115 : 0.13

  const chestRef = useRef()
  const torsoRef = useRef()
  const groupRef = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (chestRef.current) {
      // breathing rate follows the case vitals (breaths per minute)
      const rate = ((rr || 14) * Math.PI) / 30
      const amp = 0.05 + Math.min(rr || 14, 40) / 40 * 0.05
      chestRef.current.scale.z = 1 + Math.sin(t * rate) * amp
    }
    if (torsoRef.current && posture === 'arched') {
      // intermittent painful arching spasm (opisthotonus)
      torsoRef.current.position.y = 0.665 + Math.pow(Math.max(0, Math.sin(t * 0.9)), 6) * 0.045
    }
    if (groupRef.current && shivering) {
      groupRef.current.position.x = position[0] + Math.sin(t * 30) * 0.004
      groupRef.current.position.z = position[2] + Math.cos(t * 26) * 0.003
    }
  })

  const rightHandPos = posture === 'guarding-right-flank' ? [-0.02, 0.755, -0.20] : [0.02, 0.575, -0.28]
  const headTilt = posture === 'arched' ? -0.35 : 0

  return (
    <group ref={groupRef} position={position}>
      <group scale={build}>
      {/* head with simple face, resting on the pillow, face up */}
      <group position={[-0.88, 0.72, 0]} rotation={[0, 0, headTilt]}>
        <mesh><sphereGeometry args={[0.15, 20, 20]} /><meshStandardMaterial color={skin} /></mesh>
        {/* hair cap (top/back of head faces -X while supine) */}
        <mesh position={[-0.045, 0.02, 0]} scale={[0.75, 1.0, 1.0]}><sphereGeometry args={[0.152, 20, 20]} /><meshStandardMaterial color={hair} /></mesh>
        {/* closed eyes */}
        <mesh position={[0.045, 0.125, 0.058]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial color="#2b2b2b" /></mesh>
        <mesh position={[0.045, 0.125, -0.058]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial color="#2b2b2b" /></mesh>
        {/* eyebrows (furrowed in the fixed-grin face) */}
        <mesh position={[0.055, 0.148, 0.058]} rotation={[face === 'grin' ? -0.45 : 0, 0, 0.15]}><boxGeometry args={[0.012, 0.008, 0.045]} /><meshStandardMaterial color={hair} /></mesh>
        <mesh position={[0.055, 0.148, -0.058]} rotation={[face === 'grin' ? 0.45 : 0, 0, 0.15]}><boxGeometry args={[0.012, 0.008, 0.045]} /><meshStandardMaterial color={hair} /></mesh>
        {/* nose */}
        <mesh position={[0.085, 0.135, 0]}><coneGeometry args={[0.018, 0.045, 8]} /><meshStandardMaterial color={skin} /></mesh>
        {/* mouth: normal / fixed drawn-back grin (risus sardonicus) / open with grey membrane */}
        {face === 'grin' ? (
          <group>
            <mesh position={[0.125, 0.082, 0]}><boxGeometry args={[0.008, 0.02, 0.082]} /><meshStandardMaterial color="#5a3a32" /></mesh>
            <mesh position={[0.115, 0.085, 0.040]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.007, 0.012, 0.02]} /><meshStandardMaterial color="#5a3a32" /></mesh>
            <mesh position={[0.115, 0.085, -0.040]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.007, 0.012, 0.02]} /><meshStandardMaterial color="#5a3a32" /></mesh>
          </group>
        ) : face === 'open-mouth-membrane' ? (
          <group>
            <mesh position={[0.125, 0.078, 0]}><boxGeometry args={[0.014, 0.034, 0.062]} /><meshStandardMaterial color="#4a2c28" /></mesh>
            <mesh position={[0.128, 0.080, 0]}><boxGeometry args={[0.008, 0.02, 0.046]} /><meshStandardMaterial color="#b5b1aa" /></mesh>
          </group>
        ) : (
          <mesh position={[0.125, 0.078, 0]}><boxGeometry args={[0.008, 0.012, 0.05]} /><meshStandardMaterial color="#8a5a4a" /></mesh>
        )}
        {/* ears */}
        <mesh position={[0.01, 0.0, 0.15]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial color={skin} /></mesh>
        <mesh position={[0.01, 0.0, -0.15]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial color={skin} /></mesh>
      </group>
      {/* neck */}
      <mesh position={[-0.70, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.065, 0.14, 10]} /><meshStandardMaterial color={skin} /></mesh>
      {/* shoulders */}
      <mesh position={[-0.56, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[shoulderR, 0.34, 6, 12]} /><meshStandardMaterial color={gown} /></mesh>
      {/* torso in a hospital gown; breathing animation (+ arching spasm posture) */}
      <mesh ref={(m) => { chestRef.current = m; torsoRef.current = m }} position={[-0.32, posture === 'arched' ? 0.665 : 0.62, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.20, 0.42, 6, 14]} /><meshStandardMaterial color={gown} /></mesh>
      {/* gown collar V */}
      <mesh position={[-0.56, 0.70, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.07, 0.07, 0.12]} /><meshStandardMaterial color={skin} /></mesh>
      {/* arms resting alongside the body on the mattress */}
      <mesh position={[-0.28, 0.56, 0.30]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[armR, 0.40, 4, 10]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[-0.28, 0.56, -0.30]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[armR, 0.40, 4, 10]} /><meshStandardMaterial color={skin} /></mesh>
      {/* hands (right hand guards the flank in some presentations) */}
      <mesh position={[0.02, 0.575, 0.28]} scale={[1.25, 0.55, 0.85]}><sphereGeometry args={[cachexia ? 0.051 : 0.06, 10, 10]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={rightHandPos} scale={[1.25, 0.55, 0.85]}><sphereGeometry args={[cachexia ? 0.051 : 0.06, 10, 10]} /><meshStandardMaterial color={skin} /></mesh>
      {/* folded top edge of the blanket */}
      <mesh position={[-0.06, 0.70, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.06, 0.86, 6, 10]} /><meshStandardMaterial color={blanket} /></mesh>
      {/* blanket over waist and legs (color = condition status) */}
      <mesh position={[0.28, 0.63, 0]}><boxGeometry args={[0.72, 0.17, 0.92]} /><meshStandardMaterial color={blanket} /></mesh>
      {/* feet poking out from under the blanket, toes up */}
      <mesh position={[0.72, 0.63, 0.14]} rotation={[0, 0, -0.25]}><boxGeometry args={[0.07, 0.15, 0.09]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0.72, 0.63, -0.14]} rotation={[0, 0, -0.25]}><boxGeometry args={[0.07, 0.15, 0.09]} /><meshStandardMaterial color={skin} /></mesh>
      {/* case-specific clinical findings */}
      <PatientSigns signs={p.signs || []} skin={skin} />
      </group>
    </group>
  )
}


// The improved patient (the liked Grab character from /case-patients) on the main-route bed.
// Mesh-accurate case signs come from the Grab pipeline (createCaseSigns / GrabAbscess);
// PatientSigns overlays remain only for findings that pipeline does not render.
// Neck swelling and enlarged cervical nodes are drawn by CaseNeckSigns, anchored on the
// landmarks already measured for this mesh.
// rose-spots deliberately excluded: typhoid spots belong on the trunk/abdomen (per the case
// vignette and source), which is covered by clothing on this model - no arm spots as teaching.
const GRAB_OVERLAY_SIGNS = new Set(['sunken-eyes', 'sweat'])

function GrabExamPatient({ position, condition, presentation, rr, caseId }) {
  const p = presentation || {}
  const blanket = condition > 0.66 ? '#b03a4e' : condition > 0.33 ? '#c98f3f' : '#3f9e6e'
  const overlaySigns = (p.signs || []).filter((s) => GRAB_OVERLAY_SIGNS.has(s.t))
  return (
    <group position={position}>
      <GrabPatient key={caseId} caseId={caseId} rr={rr} build={p.build || 'adult'} ageYears={p.ageYears} pillow={false} />
      {/* status blanket (color = condition), over waist and legs - omitted when the case's key findings are on the legs */}
      {caseId !== 'meningococcemia' && <>
        <mesh position={[0.38, 0.72, 0]}><boxGeometry args={[0.56, 0.16, 0.92]} /><meshStandardMaterial color={blanket} /></mesh>
        <mesh position={[0.10, 0.79, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.06, 0.80, 6, 10]} /><meshStandardMaterial color={blanket} /></mesh>
      </>}
      <PatientSigns signs={overlaySigns} glb />
      <CaseNeckSigns presentation={p} />
    </group>
  )
}

function MonitorScreen({ condition, position }) {
  const lineRef = useRef()
  const matRef = useRef()
  useFrame(({ clock }) => {
    if (matRef.current) {
      const blink = condition > 0.66 ? (Math.sin(clock.elapsedTime * 6) > 0 ? 1 : 0.25) : 1
      matRef.current.emissiveIntensity = blink * 1.2
    }
  })
  const screen = condition > 0.66 ? '#ff4d6a' : condition > 0.33 ? '#ffc24b' : '#3ee6c4'
  return (
    <group position={position}>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.04, 0.06, 1.6, 8]} /><meshStandardMaterial color="#46587e" /></mesh>
      <mesh position={[0, 1.62, 0]}><boxGeometry args={[0.7, 0.5, 0.08]} /><meshStandardMaterial color="#16213c" /></mesh>
      <mesh position={[0, 1.62, 0.045]}>
        <planeGeometry args={[0.62, 0.4]} />
        <meshStandardMaterial ref={matRef} color="#04120c" emissive={screen} emissiveIntensity={1.2} />
      </mesh>
    </group>
  )
}

function IvStand({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.025, 0.025, 1.7, 8]} /><meshStandardMaterial color="#8ea0c4" /></mesh>
      <mesh position={[0.12, 1.55, 0]}><boxGeometry args={[0.16, 0.3, 0.06]} /><meshStandardMaterial color="#cfe3ff" transparent opacity={0.75} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.22, 0.24, 0.05, 12]} /><meshStandardMaterial color="#46587e" /></mesh>
    </group>
  )
}

// Consequence-scene prop: a running IV line from the stand bag toward the patient,
// shown only when a decision branch starts fluids. Device-level illustration, not
// a physiological model.
function IvDrip({ from = [1.22, 1.38, 0.9], to = [0.15, 0.80, 0.30] }) {
  const dropRef = useRef()
  const { mid, len, quat } = useMemo(() => {
    const a = new Vector3(...from), b = new Vector3(...to)
    const m = a.clone().add(b).multiplyScalar(0.5)
    const l = a.distanceTo(b)
    const dir = b.clone().sub(a).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir)
    return { mid: m, len: l, quat: q }
  }, [])
  useFrame(({ clock }) => {
    if (!dropRef.current) return
    const t = (clock.elapsedTime * 0.35) % 1
    dropRef.current.position.set(
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
    )
  })
  return (
    <group>
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[0.013, 0.013, len, 6]} />
        <meshStandardMaterial color="#d9e8ff" transparent opacity={0.9} />
      </mesh>
      <mesh position={[from[0], from[1] - 0.05, from[2]]}>
        <boxGeometry args={[0.05, 0.12, 0.05]} />
        <meshStandardMaterial color="#cfe3ff" transparent opacity={0.85} />
      </mesh>
      <mesh ref={dropRef}>
        <sphereGeometry args={[0.028, 8, 8]} />
        <meshStandardMaterial color="#9cc4ff" emissive="#7fb2e5" emissiveIntensity={0.8} transparent opacity={0.9} />
      </mesh>
    </group>
  )
}

function Cabinet({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.9, 1.0, 0.5]} /><meshStandardMaterial color="#274069" /></mesh>
      <mesh position={[0, 0.52, 0.26]}><boxGeometry args={[0.8, 0.2, 0.02]} /><meshStandardMaterial color="#33507f" /></mesh>
      <mesh position={[0, 0.78, 0.26]}><boxGeometry args={[0.8, 0.2, 0.02]} /><meshStandardMaterial color="#33507f" /></mesh>
    </group>
  )
}

function Hotspot({ position, label, active, onClick }) {
  const ref = useRef()
  const sphereMat = useRef()
  const ringMat = useRef()
  const [tapped, setTapped] = useState(false)
  useFrame(({ clock, camera }) => {
    if (!ref.current) return
    ref.current.position.y = position[1] + (tapped ? 0 : Math.sin(clock.elapsedTime * 2.4) * 0.06)
    // The marker fades out as the camera closes in (and stays faint once tapped),
    // so it never hides the finding during close inspection - no debug params needed.
    const dist = camera.position.distanceTo(ref.current.position)
    const near = Math.min(Math.max((dist - 0.9) / 1.1, 0), 1)
    const base = tapped ? 0.15 : 1
    if (sphereMat.current) sphereMat.current.opacity = 0.65 * near * base
    if (ringMat.current) ringMat.current.opacity = 0.5 * near * base
  })
  if (!active) return null
  return (
    <group ref={ref} position={position}>
      <mesh onClick={(e) => { e.stopPropagation(); setTapped(true); onClick() }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial ref={sphereMat} color="#3ee6c4" emissive="#3ee6c4" emissiveIntensity={0.9} transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.016, 8, 24]} />
        <meshStandardMaterial ref={ringMat} color="#3ee6c4" emissive="#3ee6c4" emissiveIntensity={0.6} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function CamTarget({ target }) {
  const { camera } = useThree()
  useFrame(() => { camera.lookAt(target[0], target[1], target[2]) })
  return null
}

const HOTSPOT_POSITIONS = {
  patient: [-0.4, 1.15, 0],
  monitor: [1.9, 2.15, -0.9],
  cabinet: [-2.2, 1.5, -1.6],
  iv: [1.1, 1.9, 0.9],
}

// Deterministic camera override for visual testing/support: ?cam=x,y,z&tgt=x,y,z
// fixes the camera and disables orbit controls. Absent in normal use.
function useCamOverride() {
  return useMemo(() => {
    if (typeof window === 'undefined') return null
    const q = new URLSearchParams(window.location.search)
    const cam = (q.get('cam') || '').split(',').map(Number)
    const tgt = (q.get('tgt') || '').split(',').map(Number)
    if (cam.length === 3 && cam.every(Number.isFinite)) {
      return { cam, tgt: tgt.length === 3 && tgt.every(Number.isFinite) ? tgt : [0, 0.7, 0], markers: q.get('markers') !== '0' }
    }
    return null
  }, [])
}

// A phone without WebGL cannot start the Canvas at all, so probe once and fall back to the
// flat case study instead of an empty or crashing viewport.
function useWebGLAvailable() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let supported = false
    try {
      const probe = document.createElement('canvas')
      supported = !!(probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'))
    } catch (err) {
      supported = false
    }
    setOk(supported)
  }, [])
  return ok
}


export default function ExamRoom({ condition = 0.8, presentation = null, rr = 14, hotspot, hotspotLabel, onHotspot, vitalsTick = 0, caseId = 'staph-aureus-abscess', consequence = null, title = 'Case patient', source = '' }) {
  const patientFocus = presentation?.focus || HOTSPOT_POSITIONS.patient
  const camOverride = useCamOverride()
  // Improved patient model is now the default on the main route; ?model=classic
  // temporarily restores the previous low-poly figure for comparison/fallback.
  const useGlb = useMemo(() => typeof window === 'undefined' || new URLSearchParams(window.location.search).get('model') !== 'classic', [])
  const webgl = useWebGLAvailable()
  // FIX(e): probe the base mesh before handing it to the loader. A missing/corrupt GLB
  // used to throw inside useLoader and take the whole route down with it; now the panel
  // falls back to the 2D figure and the case stays playable.
  const [modelBroken, setModelBroken] = useState(false)
  useEffect(() => {
    if (!useGlb) return
    let live = true
    fetch('/candidate7/grab-lite.glb', { method: 'HEAD' })
      .then(r => { if (live && !r.ok) setModelBroken(true) })
      .catch(() => { if (live) setModelBroken(true) })
    return () => { live = false }
  }, [useGlb])
  if (!webgl || modelBroken) {
    return (
      <div className="viewport3d" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
        <CasePatientFigure presentation={presentation} title={title} source={source} compact />
        {modelBroken ? <div className="gamelabel" style={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>Patient mesh unavailable - showing the 2D case figure instead.</div> : null}
      </div>
    )
  }
  return (
    <SceneErrorBoundary resetKey={caseId} fallback={(
      <div className="viewport3d" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
        <CasePatientFigure presentation={presentation} title={title} source={source} compact />
        <div className="gamelabel" style={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>3D scene failed to render - showing the 2D case figure instead.</div>
      </div>
    )}>
    <Canvas camera={{ position: camOverride ? camOverride.cam : [3.4, 2.6, 4.2], fov: 50 }} dpr={[1, 1.75]}>
      <color attach="background" args={['#070c1c']} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 3]} intensity={1.25} color="#fff2df" />
      <directionalLight position={[-3, 4, 2]} intensity={0.35} color="#bcd2ff" />
      <pointLight position={[-3, 3, -2]} intensity={0.5} color="#5aa2ff" />
      <spotLight position={[0.5, 4.5, 1.5]} angle={0.6} penumbra={0.7} intensity={0.9} color="#ffe9c4" target-position={[0, 0.6, 0]} />
      <Suspense fallback={null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#0d1730" />
        </mesh>
        <gridHelper args={[12, 24, '#1e2d52', '#131f3d']} />
        <Wall position={[0, 2.1, -3]} rotation={[0, 0, 0]} color="#14224a" />
        <Wall position={[-4, 2.1, 0]} rotation={[0, Math.PI / 2, 0]} color="#0e1a3c" />
        {/* window with soft daylight on the back wall */}
        <group position={[2.6, 2.3, -2.97]}>
          <mesh><boxGeometry args={[1.7, 1.3, 0.06]} /><meshStandardMaterial color="#22335f" /></mesh>
          <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.5, 1.1]} /><meshStandardMaterial color="#9fc4e8" emissive="#7fb2e5" emissiveIntensity={0.55} /></mesh>
          <mesh position={[0, 0, 0.06]}><boxGeometry args={[0.05, 1.1, 0.02]} /><meshStandardMaterial color="#22335f" /></mesh>
          <mesh position={[0, 0, 0.06]}><boxGeometry args={[1.5, 0.05, 0.02]} /><meshStandardMaterial color="#22335f" /></mesh>
        </group>
        {/* wall trim / floor line */}
        <mesh position={[0, 0.12, -2.98]}><boxGeometry args={[12, 0.24, 0.05]} /><meshStandardMaterial color="#1b2c55" /></mesh>
        <mesh position={[-3.98, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[12, 0.24, 0.05]} /><meshStandardMaterial color="#1b2c55" /></mesh>
        {/* bedside table + warm lamp */}
        <group position={[-1.9, 0, 1.3]}>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.6, 0.6, 0.5]} /><meshStandardMaterial color="#2a3f6e" /></mesh>
          <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.66, 0.05, 0.56]} /><meshStandardMaterial color="#3b5688" /></mesh>
          <mesh position={[0, 0.78, 0]}><cylinderGeometry args={[0.03, 0.05, 0.28, 10]} /><meshStandardMaterial color="#8ea0c4" /></mesh>
          <mesh position={[0, 0.98, 0]}><coneGeometry args={[0.14, 0.16, 12, 1, true]} /><meshStandardMaterial color="#ffd9a0" emissive="#ffca7a" emissiveIntensity={0.7} side={2} /></mesh>
          <pointLight position={[0, 1.0, 0]} intensity={0.55} color="#ffca7a" distance={3.2} />
        </group>
        <Bed position={[0, 0, 0]} />
        {useGlb
          ? <GrabExamPatient position={[0, 0, 0]} condition={condition} presentation={presentation} rr={rr} caseId={caseId} />
          : <Patient position={[0, 0.05, 0]} condition={condition} presentation={presentation} rr={rr} />}
        <MonitorScreen position={[1.9, 0, -0.9]} condition={condition} />
        <IvStand position={[1.1, 0, 0.9]} />
        {consequence?.ivRunning ? <IvDrip /> : null}
        <Cabinet position={[-2.2, 0, -1.6]} />
        {camOverride && !camOverride.markers ? null : Object.entries(HOTSPOT_POSITIONS).map(([key, pos]) => (
          <Hotspot key={key} position={key === 'patient' ? patientFocus : pos} label={hotspotLabel}
            active={hotspot === key} onClick={onHotspot} />
        ))}
      </Suspense>
      {camOverride
        ? <CamTarget target={camOverride.tgt} />
        : <OrbitControls enablePan={false} minDistance={1.2} maxDistance={8} maxPolarAngle={Math.PI / 2.05} />}
    </Canvas>
    </SceneErrorBoundary>
  )
}

