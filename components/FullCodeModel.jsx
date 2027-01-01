'use client'

// Bedside 3D view built from the ORIGINAL Full Code glTF assets the user
// supplied (FullCode_3D_Assets, from their Drive links). Nothing here is a
// primitive stand-in:
//
//   patient body ...... Patients/Exported/Elliot.gltf (male) / Claire.gltf (female)
//   patient animation . Patients/Exported/Master.gltf clip library (88 clips),
//                       re-bound onto the body skeleton (117 of 118 bones shared)
//   ward bay .......... Scenes/LowAcuity/LowAcuity.gltf (the full low-acuity bay:
//                       gurney + mattress + monitor + IV pole + walls + ceiling)
//
// The ward bay and the patient body are both exported Z-up from Blender, so each
// is rotated once into the Y-up world the renderer works in, then the patient is
// laid supine on the bay's own mattress with the Master library's LyingDown_Rest
// clip. Files live under /public/fullcode3d with their original folder layout,
// because each .gltf points at its .bin and textures by bare filename. Master.gltf
// is Draco-compressed, so the decoder is self-hosted at /fullcode3d/draco.

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import * as THREE from 'three'
import { SceneLights, VIEWS } from './scene-rig'
import { GLB_DECODERS } from '../lib/glbDecoders'
import { useReducedMotion } from '../lib/useReducedMotion'
import { modelSizeLabel } from '../lib/modelStatus'

const ASSET_ROOT = '/fullcode3d'

let sharedLoader = null
function getLoader() {
  if (typeof window === 'undefined') return null
  if (!sharedLoader) {
    const draco = new DRACOLoader()
    draco.setDecoderPath(`${ASSET_ROOT}/draco/`)
    sharedLoader = GLB_DECODERS(new GLTFLoader())
    sharedLoader.setDRACOLoader(draco)
  }
  return sharedLoader
}

const cache = new Map()

function useGltf(url) {
  const [state, setState] = useState(() => (cache.has(url) ? { gltf: cache.get(url) } : { gltf: null }))

  useEffect(() => {
    if (!url) return
    if (cache.has(url)) {
      setState({ gltf: cache.get(url) })
      return
    }
    const loader = getLoader()
    if (!loader) return
    let alive = true
    loader.load(
      url,
      gltf => {
        cache.set(url, gltf)
        if (alive) setState({ gltf })
      },
      undefined,
      err => {
        if (alive) setState({ gltf: null, error: (err && err.message) || 'load failed' })
      },
    )
    return () => {
      alive = false
    }
  }, [url])

  return state
}

export const PATIENT_MODELS = {
  male: { url: `${ASSET_ROOT}/patients/Elliot.gltf`, label: 'Elliot.gltf' },
  female: { url: `${ASSET_ROOT}/patients/Claire.gltf`, label: 'Claire.gltf' },
}

export const ANIM_LIBRARY = {
  url: `${ASSET_ROOT}/patients/Master.gltf`,
  label: 'Master.gltf',
}

// --- bedside distress cues --------------------------------------------------
// The chart hands the worn state down as a single 0..1 `distress` number derived from the same
// vitals the engine just wrote, so a wrong order leaves a mark on the patient and the bay, not
// only in the note: skin flushes and sheens, the monitor screen goes from bedside green to a
// pulsing alarm red. Nothing clinical is decided here - the numbers are the engine's.

const FLUSH = new THREE.Color('#c8371f')
// How hard the fever flush pulls the skin toward FLUSH. The default is the masked
// flush: the tint stops at the neck, so the face keeps its features at phone size.
// `?flush=full` brings back the older whole-body tint that reddened the face with it,
// from the same build, so the two can be compared frame-for-frame.
const FLUSH_MODE = (() => {
  if (typeof window === 'undefined') return 'soft'
  try {
    return new URLSearchParams(window.location.search).get('flush') === 'full' ? 'full' : 'soft'
  } catch {
    return 'soft'
  }
})()
const FLUSH_GAIN = FLUSH_MODE === 'full' ? 1 : 0.35
const ALARM_GREEN = new THREE.Color('#7ff0d0')
const ALARM_RED = new THREE.Color('#ff2f1c')
const SKIN_MAT = /^(ElliotDiffuse|ElliotTransparentMaterial|ClaireDiffuse|ClaireTransparentMaterial)/i
// beads of sweat, laid out over the forehead in world axes (he lies supine, face to +Y)
const SWEAT_OFFSETS = [
  [-0.05, 0.062, 0.012], [-0.026, 0.072, 0.03], [0.002, 0.076, 0.008],
  [0.03, 0.07, 0.028], [0.052, 0.06, 0.006], [-0.014, 0.07, -0.026],
  [0.02, 0.066, -0.03], [-0.042, 0.05, 0.04],
]

function clamp01(n) {
  if (!Number.isFinite(n)) return 0
  return n < 0 ? 0 : n > 1 ? 1 : n
}

export const BAY_SCENES = {
  'low-acuity': {
    url: `${ASSET_ROOT}/scenes/lowacuity/LowAcuity.gltf`,
    label: 'LowAcuity.gltf',
  },
  'resuscitation': {
    url: `${ASSET_ROOT}/scenes/resuscitationbay/ResuscitationBay.glb`,
    label: 'ResuscitationBay.glb',
  },
}

// The patient is bedded down, not standing on a grid: these are the bed-mounted
// clips from the Master library, in preference order.
const BEDSIDE_CLIPS = ['LyingDown_Rest', 'LyingDownUnconscious_Rest', 'Lethargic_Rest']

// A patient who cannot lie flat (epiglottitis sits forward in the tripod posture)
// uses the alert clip set for the upper body, and is then seated on the edge of
// the mattress instead of being stood on it: the clip already carries the hunch,
// the open mouth and the fast respiratory rate, and the legs are re-posed out of
// the standing idle into a sitting one (see SEATED / applySeatPose).
const UPRIGHT_CLIPS = ['Alert_Idle_HunchOver', 'Alert_Breathing_HighRR', 'Alert_Idle_1', 'Alert_Rest']
const UPRIGHT_POSTURES = new Set(['tripod', 'upright', 'sitting-forward'])

// How a tripod patient is bedded: bottom at the edge of the mattress, torso tipped
// forward over the knees, thighs running out past the side of the bed and shins
// hanging straight down - a child with epiglottitis, not a mannequin standing up.
const SEATED = {
  ventralYawDeg: -20, // 0 faces straight out of the near (+X) side; negative swings toward the head end
  leanDeg: 17,        // extra forward lean added to the clip's own hunch
  hipDeg: 88,         // hip flexion: thigh vertical -> horizontal, out over the edge
  kneeDeg: 86,        // knee flexion: shin down from the knee
  ankleDeg: 10,       // toes eased down so the feet hang relaxed
  hipInsetX: 0.03,    // hip joint this far inside the mattress side edge
  seatZ: 0.02,        // where along the bed the child sits
  hipLiftY: 0.085,    // hip joint sits this far above the mattress top (buttock flesh)
}

// Measured off LowAcuity.gltf in its own (Z-up) units: the mattress is 0.84 m
// wide x 2.38 m long and its top face sits 0.806 m off the floor. The bay's own
// MattressHeadBone sits at local +Y, so after the Z-up -> Y-up turn the head of
// the bed is at world -Z.
const BAY = {
  mattressTopY: 0.806,
  mattressHalfWidth: 0.42,
  headEndZ: -1.18,
  bedCenterX: 0.0,
}

// Elliot/Claire measure 1.75 m head-to-toe once the Master lying clips are bound.
const BODY_NATIVE_HEIGHT = 1.75

// The Master.gltf lying clips pose the body with its head along local +Y, its
// ventral side along local +Z and its width along local X (measured from the
// skinned ElliotBase bounds: 0.68 x 1.75 x 0.29). Map that onto the bed:
//   local X -> world X   (shoulders across the mattress)
//   local Y -> world -Z  (head toward the head of the bed)
//   local Z -> world +Y  (face up, not face down)
const BODY_BASIS = new THREE.Matrix4().makeBasis(
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(0, 0, -1),
  new THREE.Vector3(0, 1, 0),
)

// helper geometry the Blender export carries: interaction targets, spline wires
const HELPER = /(click|highlight|bezier|^wire|curve)/i

function prune(object, { keepBezier = false } = {}) {
  object.traverse(o => {
    if (o.isLine || o.isLineSegments || o.isPoints || o.isSprite) {
      o.visible = false
      return
    }
    if (HELPER.test(o.name || '') && !(keepBezier && /bezier/i.test(o.name))) {
      o.visible = false
      return
    }
    if (o.isMesh) o.frustumCulled = false
  })
}

function countMeshes(root) {
  let n = 0
  root.traverse(o => {
    if (o.isMesh) n += 1
  })
  return n
}

function countMaterials(root) {
  const set = new Set()
  root.traverse(o => {
    if (o.isMesh) {
      if (Array.isArray(o.material)) o.material.forEach(m => set.add(m.uuid))
      else if (o.material) set.add(o.material.uuid)
    }
  })
  return set.size
}

// --- the ward bay -----------------------------------------------------------

function WardBay({ distress = 0, scene = 'low-acuity', onBounds }) {
  const bayScene = BAY_SCENES[scene] || BAY_SCENES['low-acuity']
  const room = useGltf(bayScene.url)
  const screens = useRef([])

  useEffect(() => {
    if (!room.gltf) return
    const sceneObj = room.gltf.scene
    prune(sceneObj)
    // Z-up export -> Y-up world, then slide the bay so the bed sits at the origin
    sceneObj.rotation.set(-Math.PI / 2, 0, 0)
    sceneObj.position.set(0.015, 0, 0.111)
    // The bay export ships its own ceiling rig: two directional "Sun" lights at
    // 683 lux each. Left as-is they blow every surface to pure white and the
    // textures disappear, so bring them down to lamp-level and let the small
    // three-point rig in <Lights /> do the rest.
    sceneObj.traverse(o => {
      if (!o.isLight) return
      if (o.intensity > 5) o.intensity = Math.min(1.0, o.intensity * 0.0014)
    })
    // the wall monitor's screen: the bedside read the learner looks at first
    const found = []
    sceneObj.traverse(o => {
      if (!o.isMesh || !o.material) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach(m => {
        if (!/MonitorScreen/i.test(m.name || '')) return
        if (!m.userData.__screen) {
          m.userData.__screen = {
            color: m.color ? m.color.clone() : null,
            emissive: m.emissive ? m.emissive.clone() : null,
            intensity: m.emissiveIntensity ?? 1,
          }
        }
        found.push(m)
      })
    })
    screens.current = found
    sceneObj.updateMatrixWorld(true)
    // The orbit clamp needs the room's real size: the resuscitation bay is about
    // half the size of the low-acuity ward, so one shared radius lets the camera
    // swing out through its partition and walls.
    if (onBounds) onBounds(new THREE.Box3().setFromObject(sceneObj))
  }, [room.gltf, onBounds])

  // Monitor screens sit at a steady alarm colour when motion is reduced instead of pulsing.
  const reduceMotion = useReducedMotion()

  useFrame(({ clock }) => {
    const d = clamp01(distress)
    const beat = !reduceMotion && d > 0.02
      ? 0.6 + 0.4 * Math.sin(clock.elapsedTime * (2.4 + 5 * d))
      : d > 0.02 ? 0.8 : 1
    screens.current.forEach(m => {
      const base = m.userData.__screen
      if (!base) return
      if (base.color && m.color) m.color.copy(ALARM_GREEN).lerp(ALARM_RED, clamp01(d * 1.15 * beat))
      if (base.emissive && m.emissive) {
        m.emissive.copy(ALARM_GREEN).lerp(ALARM_RED, clamp01(d * 1.15 * beat))
        m.emissiveIntensity = base.intensity * (0.35 + 0.65 * d)
      }
    })
  })

  if (room.error) throw new Error(room.error)
  if (!room.gltf) return null
  return <primitive object={room.gltf.scene} />
}

// --- the patient, laid in that bed -----------------------------------------

function boneBox(root) {
  const box = new THREE.Box3()
  const v = new THREE.Vector3()
  root.traverse(o => {
    if (o.isBone) box.expandByPoint(o.getWorldPosition(v))
  })
  return box
}

// True surface bounds of the posed body. Bone positions alone sit inside the
// flesh, and whole-scene bounds get inflated by the accessory wires, so this
// samples the skinned body mesh (ElliotBase / ClaireBase) vertices.
function surfaceBox(root) {
  const box = new THREE.Box3()
  const v = new THREE.Vector3()
  let found = false
  root.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return
    if (!/^ElliotBase$|^ClaireBase$/i.test(o.name || '')) return
    found = true
    const count = o.geometry.attributes.position.count
    const step = Math.max(1, Math.floor(count / 3000))
    for (let i = 0; i < count; i += step) {
      o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld)
      box.expandByPoint(v)
    }
  })
  return found && !box.isEmpty() ? box : boneBox(root)
}

// --- seated (tripod) posing -------------------------------------------------
// The alert clips are standing idles, so a tripod patient keeps standing on the
// mattress with his shoes on unless the legs are re-posed. Two helpers do that:
// one builds the world basis of a seated body (head up, ventral side out over the
// near edge of the bed, torso tipped forward) and one bends the hip / knee / ankle
// chains after the mixer has written its own pose.
function seatedAxes() {
  const yaw = THREE.MathUtils.degToRad(SEATED.ventralYawDeg)
  const lean = THREE.MathUtils.degToRad(SEATED.leanDeg)
  const ventral = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize()
  const up = new THREE.Vector3(0, 1, 0)
    .multiplyScalar(Math.cos(lean))
    .addScaledVector(ventral, Math.sin(lean))
    .normalize()
  const side = new THREE.Vector3().crossVectors(up, ventral).normalize()
  return { ventral, up, side }
}

function seatedBasis() {
  const { ventral, up, side } = seatedAxes()
  return new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(side, up, ventral),
  )
}

// glTF joint names arrive as thigh.L, but PropertyBinding.sanitizes the dot away
// (thigh_L), so every key is folded to the same shape and looked up that way.
const boneKey = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '')
const boneAlias = (name) => String(name || '').toLowerCase()
function boneIndex(root) {
  if (!root.userData.__bones) {
    const map = {}
    root.traverse(o => {
      if (!o.isBone) return
      map[boneKey(o.name)] = o
      map[boneAlias(o.name)] = o
    })
    root.userData.__bones = map
  }
  return root.userData.__bones
}

// Rotate a bone by `deg` around a world axis, on top of whatever the clip posed.
// Doing it in world space keeps the flex independent of the rig's bone roll.
const _pq = new THREE.Quaternion()
const _rq = new THREE.Quaternion()
const _dq = new THREE.Quaternion()
function rotateBoneWorld(bone, axis, deg) {
  if (!bone || !bone.parent) return
  bone.parent.updateWorldMatrix(true, false)
  bone.parent.getWorldQuaternion(_pq)
  _rq.setFromAxisAngle(axis, THREE.MathUtils.degToRad(deg))
  _dq.copy(_pq).invert().multiply(_rq).multiply(_pq)
  bone.quaternion.premultiply(_dq)
  bone.updateMatrixWorld(true)
}

// Hip flexion swings the leg out toward the ventral side, the knee folds the shin
// back down under the knee, the ankle eases the toes down.
//
// The bend is always applied to the clip's own baseline for that bone, never on top
// of the live quaternion. The mixer rewrites the pose every frame, but only for the
// bones its clip actually animates; a leg bone the clip leaves alone would otherwise
// keep last frame's bend and collect another 88 degrees of hip flexion sixty times a
// second, which folds the legs up onto the mattress and drags the body with them.
// Capturing the baseline once (after the first clip write) makes the pose idempotent.
const seatBaseline = new WeakMap()

function seatBase(bone) {
  if (!bone) return null
  let q = seatBaseline.get(bone)
  if (!q) {
    q = bone.quaternion.clone()
    seatBaseline.set(bone, q)
  }
  return q
}

function applySeatPose(root) {
  const bones = boneIndex(root)
  const { side } = seatedAxes()
  ;['l', 'r'].forEach((s) => {
    const chain = [
      [bones[boneKey(`thigh.${s}`)], -SEATED.hipDeg],
      [bones[boneKey(`shin.${s}`)], SEATED.kneeDeg],
      [bones[boneKey(`foot.${s}`)], SEATED.ankleDeg],
    ]
    chain.forEach(([bone, deg]) => {
      const base = seatBase(bone)
      if (!base) return
      bone.quaternion.copy(base)
      rotateBoneWorld(bone, side, deg)
    })
  })
}

// World-space snapshot of the seated body, for the browser-side geometry check.
// Read live (not at mount) so a pose that keeps drifting between frames shows up.
function jointReport(root) {
  const bones = boneIndex(root)
  const r = v => (v ? v.toArray().map(n => +n.toFixed(3)) : null)
  const at = name => {
    const b = bones[boneKey(name)]
    return b ? b.getWorldPosition(new THREE.Vector3()) : null
  }
  const head = at('head')
  const hipL = at('thigh.L')
  const hipR = at('thigh.R')
  const hip = hipL && hipR ? hipL.clone().add(hipR).multiplyScalar(0.5) : hipL || hipR
  const knee = at('shin.L')
  const foot = at('foot.L')
  const toe = at('toe.L')
  const box = surfaceBox(root)
  return {
    head: r(head), hip: r(hip), knee: r(knee), foot: r(foot), toe: r(toe),
    handL: r(at('hand.L')), handR: r(at('hand.R')), neck: r(at('neck')),
    box: box.isEmpty() ? null : [box.min.toArray().map(n => +n.toFixed(3)), box.max.toArray().map(n => +n.toFixed(3))],
    mattressTopY: BAY.mattressTopY,
    mattressHalfWidth: BAY.mattressHalfWidth,
    headAboveMattress: head ? +(head.y - BAY.mattressTopY).toFixed(3) : null,
    headAboveHip: head && hip ? +(head.y - hip.y).toFixed(3) : null,
    hipAboveMattress: hip ? +(hip.y - BAY.mattressTopY).toFixed(3) : null,
    hipInsideEdge: hip ? +(BAY.mattressHalfWidth - hip.x).toFixed(3) : null,
    kneeOutsideEdge: knee ? +(knee.x - BAY.mattressHalfWidth).toFixed(3) : null,
    kneeAboveMattress: knee ? +(knee.y - BAY.mattressTopY).toFixed(3) : null,
    footBelowMattress: foot ? +(BAY.mattressTopY - foot.y).toFixed(3) : null,
    footOutsideEdge: foot ? +(foot.x - BAY.mattressHalfWidth).toFixed(3) : null,
  }
}

// A patient in a bed is not wearing shoes. The Master export ships footwear as its
// own meshes, so they are hidden rather than deleted (the same asset is used for
// the bay-wide views).
const FOOTWEAR = /shoe|sandal|boot|slipper/i
function hideFootwear(root) {
  root.traverse(o => {
    if (!o.name || !FOOTWEAR.test(o.name)) {
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []
      if (!mats.some(m => FOOTWEAR.test(m?.name || ''))) return
    }
    o.visible = false
    if (o.isMesh) o.castShadow = false
  })
}

// A flush that stops at the neck. One material covers the whole child, so the face
// can only be kept out of the fever tint per fragment: the mask reads the vertex's
// bind-pose height, which names the body part however the patient is posed or
// scaled. Installed on every path except `?flush=full`, which keeps the older
// whole-body tint for comparison.
const FLUSH_HEAD_FRACTION = 0.84
const FLUSH_HEAD_BAND = 0.05

function installMaskedFlush(root, amount) {
  const uniforms = {
    uFlushColor: { value: FLUSH.clone() },
    uFlushAmount: { value: amount },
    uHeadZ: { value: 0 },
    uHeadBand: { value: FLUSH_HEAD_BAND },
  }
  let count = 0
  root.traverse(o => {
    if (!o.isMesh || !o.geometry) return
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    const isSkin = /Body_Default/i.test(o.name || '') || mats.some(m => SKIN_MAT.test(m?.name || ''))
    if (!isSkin) return
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    uniforms.uHeadZ.value = o.geometry.boundingBox.max.z * FLUSH_HEAD_FRACTION
    mats.forEach(m => {
      if (!m) return
      if (m.userData.__flushUniforms) {
        m.userData.__flushUniforms.uFlushAmount.value = amount
        return
      }
      m.userData.__flushUniforms = uniforms
      m.onBeforeCompile = shader => {
        shader.uniforms.uFlushColor = uniforms.uFlushColor
        shader.uniforms.uFlushAmount = uniforms.uFlushAmount
        shader.uniforms.uHeadZ = uniforms.uHeadZ
        shader.uniforms.uHeadBand = uniforms.uHeadBand
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vFlushZ;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFlushZ = position.z;')
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\nuniform vec3 uFlushColor;\nuniform float uFlushAmount;\nuniform float uHeadZ;\nuniform float uHeadBand;\nvarying float vFlushZ;'
          )
          .replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n  float headMask = smoothstep(uHeadZ - uHeadBand, uHeadZ + 0.01, vFlushZ);\n  diffuseColor.rgb *= mix(vec3(1.0), uFlushColor, uFlushAmount * (1.0 - headMask));'
          )
          .replace(
            '#include <roughnessmap_fragment>',
            '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.62, uFlushAmount * (1.0 - headMask));'
          )
          .replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= (1.0 - headMask * 0.85);'
          )
      }
      m.needsUpdate = true
      count++
    })
  })
  return count
}

// The IV catheter. The model ships its own dongle as a skinned mesh bound to the body
// skeleton (node IVDongleAccessory, skin 0), parked at the model origin - reparenting a
// skinned mesh onto a bone moves the skinned surface and is what took the case page to
// the no-3D fallback. This builds a small hub of its own on the back of the right hand
// instead: no model node is moved, no geometry or vertex buffer is written, and every
// step is guarded so a failure here can only cost the hub, never the scene.
const IV_HUB_LENGTH = 0.03

function buildIvHub(root, groupScale = 1) {
  let hand = null
  root.traverse(o => {
    if (!hand && o.isBone && /^hand[._]?R$/i.test(o.name || '')) hand = o
  })
  if (!hand) return null
  const already = hand.getObjectByName('ivHub')
  if (already) return already

  // the body is scaled to the case's height, so size the hub against that scale to keep
  // it 3 cm on the patient whatever the case
  const L = IV_HUB_LENGTH / (groupScale || 1)
  const plastic = new THREE.MeshStandardMaterial({ color: '#eef1f5', roughness: 0.45, metalness: 0.05 })
  const cap = new THREE.MeshStandardMaterial({ color: '#2f5fd0', roughness: 0.5 })

  const hub = new THREE.Group()
  hub.name = 'ivHub'

  // Place it from the rig itself instead of guessing the hand bone's axes: the fingers run
  // along the hand's first finger bone, and the back of a supine hand faces world up.
  const finger = hand.children.find(c => c.isBone && c.position.lengthSq() > 1e-8)
  const along = finger ? finger.position.clone().normalize() : new THREE.Vector3(0, 1, 0)
  const worldToHand = hand.getWorldQuaternion(new THREE.Quaternion()).invert()
  const dorsum = new THREE.Vector3(0, 1, 0).applyQuaternion(worldToHand).normalize()
  const across = new THREE.Vector3().crossVectors(along, dorsum).normalize()
  if (across.lengthSq() < 1e-6) across.set(1, 0, 0)
  const normal = new THREE.Vector3().crossVectors(across, along).normalize()
  hub.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, along, normal))
  // a third of the way from the wrist to the knuckles, lifted onto the skin
  hub.position.copy(normal).multiplyScalar(L * 0.55).addScaledVector(along, L * 0.35)

  // the barrel runs along the hand
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(L * 0.16, L * 0.13, L, 10), plastic)
  hub.add(barrel)

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(L * 0.1, L * 0.1, L * 0.22, 8), cap)
  collar.position.y = L * 0.45
  hub.add(collar)

  // the wings lie flat on the skin, across the back of the hand
  const wing = new THREE.Mesh(new THREE.BoxGeometry(L * 0.9, L * 0.5, L * 0.06), plastic)
  wing.position.set(0, -L * 0.1, -L * 0.09)
  hub.add(wing)
  hand.add(hub)
  hub.updateMatrixWorld(true)
  try {
    window.__ivHub = {
      hand: hand.getWorldPosition(new THREE.Vector3()).toArray().map(n => +n.toFixed(3)),
      hub: hub.getWorldPosition(new THREE.Vector3()).toArray().map(n => +n.toFixed(3)),
      dorsum: normal.toArray().map(n => +n.toFixed(3)),
      along: along.toArray().map(n => +n.toFixed(3)),
      size: +L.toFixed(4),
    }
  } catch (e) {}
  return hub
}

function BedPatient({ bodyUrl, heightM, onStatus, distress = 0, posture = 'supine', onBounds }) {
  const body = useGltf(bodyUrl)
  const anims = useGltf(ANIM_LIBRARY.url)
  const group = useRef(null)
  const mixer = useRef(null)
  const beads = useRef(null)
  const headBone = useRef(null)
  const beadTmp = useRef(new THREE.Vector3())
  const [ready, setReady] = useState(false)
  const upright = UPRIGHT_POSTURES.has(posture)

  useEffect(() => {
    const g = group.current
    if (!g || !body.gltf) return

    // World orientation of the body. Supine: the Master lying clips are mapped
    // straight onto the bed (local +Y to the head of the bed, local +Z to the
    // ceiling). Upright: the same rig is turned to sit on the edge of the bed -
    // head up, ventral side out over the near side of the mattress, torso tipped
    // forward - and then the legs are folded out of the standing idle.
    const basis = new THREE.Quaternion().setFromRotationMatrix(BODY_BASIS)
    if (upright) basis.copy(seatedBasis())
    g.quaternion.copy(basis)
    const s = heightM ? heightM / BODY_NATIVE_HEIGHT : 1
    g.scale.setScalar(s)
    g.position.set(0, 0, 0)
    g.updateMatrixWorld(true)

    let clipName = null
    let clips = 0
    if (anims.gltf?.animations?.length) {
      const all = anims.gltf.animations
      clips = all.length
      const wanted = upright ? UPRIGHT_CLIPS : BEDSIDE_CLIPS
      const clip =
        wanted.map(n => all.find(c => c.name === n)).find(Boolean) ||
        (upright
          ? all.find(c => /^alert_idle/i.test(c.name)) || all.find(c => /^alert/i.test(c.name))
          : all.find(c => /lyingdown/i.test(c.name))) ||
        all[0]
      clipName = clip?.name || null
      mixer.current?.stopAllAction()
      const m = new THREE.AnimationMixer(body.gltf.scene)
      m.clipAction(clip).reset().setLoop(THREE.LoopRepeat, Infinity).play()
      m.update(0)
      mixer.current = m
    }

    // No shoes in bed, and a seated patient's legs are folded in after every clip
    // write (the mixer runs again each frame, so this is re-applied there too).
    hideFootwear(g)
    if (upright) {
      applySeatPose(g)
      g.updateMatrixWorld(true)
    }

    // Settle the posed body onto the mattress. Supine: head just inside the head of
    // the bed, shoulders on the centreline, back a couple of centimetres into the
    // mattress. Seated: the hip joint is placed at the side edge of the mattress -
    // bottom on the edge, thighs out over it, shins hanging down past it.
    g.updateMatrixWorld(true)
    const box = surfaceBox(g)
    if (upright) {
      const bones = boneIndex(g)
      const left = bones[boneKey('thigh.L')]
      const right = bones[boneKey('thigh.R')]
      if (left && right) {
        const hip = left.getWorldPosition(new THREE.Vector3())
          .add(right.getWorldPosition(new THREE.Vector3()))
          .multiplyScalar(0.5)
        const target = new THREE.Vector3(
          BAY.mattressHalfWidth - SEATED.hipInsetX,
          BAY.mattressTopY + SEATED.hipLiftY,
          SEATED.seatZ,
        )
        g.position.add(target.sub(hip))
        g.updateMatrixWorld(true)
      } else if (!box.isEmpty()) {
        g.position.x += BAY.bedCenterX - (box.min.x + box.max.x) / 2
        g.position.z += BAY.headEndZ + 0.34 - box.min.z
        g.position.y += BAY.mattressTopY - box.min.y
        g.updateMatrixWorld(true)
      }
    } else if (!box.isEmpty()) {
      const backSinkY = BAY.mattressTopY - 0.02
      g.position.x += BAY.bedCenterX - (box.min.x + box.max.x) / 2
      g.position.z += BAY.headEndZ + 0.06 - box.min.z
      g.position.y += backSinkY - box.min.y
      g.updateMatrixWorld(true)
    }
    onBounds?.(surfaceBox(g).clone())

    const after = boneBox(g)
    try {
      window.__fc3d = {
        pose: clipName,
        posture,
        upright,
        clips,
        bones: (() => {
          let n = 0
          g.traverse(o => {
            if (o.isBone) n++
          })
          return n
        })(),
        boneBox: [after.min.toArray().map(n => +n.toFixed(2)), after.max.toArray().map(n => +n.toFixed(2))],
        legBones: Object.keys(boneIndex(g)).filter(k => /thigh|shin|foot/.test(k)).slice(0, 12),
        rootPos: g.position.toArray().map(n => +n.toFixed(3)),
        rootScale: +s.toFixed(3),
        seat: (() => {
          if (!upright) return null
          const bones = boneIndex(g)
          const hip = bones[boneKey('thigh.L')]?.getWorldPosition(new THREE.Vector3())
          const knee = bones[boneKey('shin.L')]?.getWorldPosition(new THREE.Vector3())
          const foot = bones[boneKey('foot.L')]?.getWorldPosition(new THREE.Vector3())
          const r = v => (v ? v.toArray().map(n => +n.toFixed(3)) : null)
          return {
            hip: r(hip), knee: r(knee), foot: r(foot),
            hipAboveMattress: hip ? +(hip.y - BAY.mattressTopY).toFixed(3) : null,
            footBelowMattress: foot ? +(BAY.mattressTopY - foot.y).toFixed(3) : null,
            footOutsideEdge: foot ? +(foot.x - BAY.mattressHalfWidth).toFixed(3) : null,
            hipInsideEdge: hip ? +(BAY.mattressHalfWidth - hip.x).toFixed(3) : null,
          }
        })(),
        shoesVisible: (() => {
          let n = 0
          g.traverse(o => {
            if (o.isMesh && o.visible !== false && FOOTWEAR.test(o.name || '')) n++
          })
          return n
        })(),
      }
      window.__fc3dPose = () => jointReport(g)
    } catch (e) {}

    setReady(true)
    onStatus?.({
      meshes: countMeshes(body.gltf.scene),
      materials: countMaterials(body.gltf.scene),
      clips,
      playing: clipName,
      sizeM: modelSizeLabel(heightM || BODY_NATIVE_HEIGHT),
      error: null,
    })

    return () => {
      mixer.current?.stopAllAction()
      mixer.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body.gltf, anims.gltf, heightM, posture])

  // body surface answers the same `distress` number: flushed, hot and wet-looking skin as the
  // systemic response worsens, back to bed-normal when the patient is turned around.
  useEffect(() => {
    const root = body.gltf?.scene
    if (!root) return
    const d = clamp01(distress)
    root.traverse(o => {
      if (!o.isMesh || !o.material) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach(m => {
        const isSkin = SKIN_MAT.test(m.name || '') || /Body_Default/i.test(o.name || '')
        if (!isSkin || !m.color) return
        if (!m.userData.__skin) {
          m.userData.__skin = {
            color: m.color.clone(),
            emissive: m.emissive ? m.emissive.clone() : null,
            emissiveIntensity: m.emissiveIntensity ?? 1,
            roughness: typeof m.roughness === 'number' ? m.roughness : 1,
          }
        }
        const base = m.userData.__skin
        if (FLUSH_MODE !== 'full') {
          // the mask in the shader owns the tint, the sheen and the emissive
          m.color.copy(base.color)
          if (base.emissive && m.emissive) m.emissive.copy(base.emissive)
          return
        }
        m.color.copy(base.color).lerp(FLUSH, 0.5 * d * FLUSH_GAIN)
        if (base.emissive && m.emissive) {
          m.emissive.copy(base.emissive).lerp(FLUSH, 0.35 * d * FLUSH_GAIN)
          m.emissiveIntensity = base.emissiveIntensity * (1 + 0.6 * d)
        }
        // sweating reads as a wet sheen: rougher to glassier
        if (typeof m.roughness === 'number') m.roughness = Math.max(0.12, base.roughness - 0.35 * d)
      })
    })
    if (FLUSH_MODE !== 'full') {
      try {
        installMaskedFlush(root, 0.5 * d * FLUSH_GAIN)
      } catch (err) {
        console.warn('masked flush skipped:', err)
      }
    }
    // where the head is, in world space, for the sweat beads
    const head = []
    root.traverse(o => {
      if (o.isBone && /^head$/i.test(o.name || '')) head.push(o)
    })
    headBone.current = head[0] || null
  }, [body.gltf, distress])

  // IV catheter hub. Its own effect and its own guard: the earlier attempt sat inside the
  // bedding effect, so whatever it threw took the whole case page to the fallback. Nothing
  // here can throw past this catch.
  useEffect(() => {
    const root = body.gltf?.scene
    const g = group.current
    if (!root || !g) return
    try {
      buildIvHub(root, g.scale.x)
    } catch (err) {
      console.warn('IV hub skipped:', err)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body.gltf, heightM, posture])

  useFrame(() => {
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
  })

  useEffect(() => {
    const err = body.error || anims.error
    if (err) onStatus?.({ error: err })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body.error, anims.error])

  // Reduced motion: the body settles into its pose once and then holds it, instead of
  // breathing/idling through the clip. Static pose is the content; the loop is decoration.
  const reduceMotion = useReducedMotion()
  const settled = useRef(0)

  useFrame((_, delta) => {
    // clamp so a tab that was backgrounded does not scrub the clip forward
    const m = mixer.current
    if (!m) return
    const step = Math.min(delta, 0.05)
    if (reduceMotion) {
      if (settled.current < 0.4) {
        settled.current += step
        m.update(step)
      }
    } else {
      m.update(step)
    }
    // the clip writes a standing pose every frame: fold the legs back into the
    // sitting one before the renderer draws
    if (upright && group.current) applySeatPose(group.current)
  })

  if (body.error) throw new Error(body.error)
  if (!body.gltf) return null
  return (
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
}

// --- camera + light rig ----------------------------------------------------
// The rig itself lives in ./scene-rig so the case route (/case/<id>) renders the
// same lighting and bedside camera as this chart route.

function Rig({ mode }) {
  const { camera } = useThree()
  const view = VIEWS[mode] || VIEWS.bedside
  useEffect(() => {
    camera.position.set(...view.pos)
    camera.near = 0.03
    camera.far = 80
    camera.lookAt(...view.target)
    camera.updateProjectionMatrix()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, mode])
  return null
}

// Framing guard. The station above is tuned for a supine adult, and it used to
// clip the patient's head at the right edge of the canvas on the case route:
// a child is shorter but the upright tripod pose is taller and further forward,
// and the canvas is whatever width the browser gives it. So once the patient has
// been posed and settled, the camera is pushed straight back along its existing
// view direction until every corner of the posed body's bounds sits inside both
// the vertical and the horizontal field of view, with a small margin. Orbit,
// zoom limits and the look-at target are untouched.
const FRAME_MARGIN = 1.14
// Pixel padding kept between the patient and the HUD chip pinned to the canvas.
const HUD_CLEAR_PX = 10

function hudRect(canvas) {
  if (typeof document === 'undefined' || !canvas) return null
  const slot = canvas.closest('.viewport3d') || canvas.parentElement
  const hud = slot ? slot.querySelector('.hud') : null
  if (!hud) return null
  const c = canvas.getBoundingClientRect()
  const h = hud.getBoundingClientRect()
  if (!c.width || !c.height) return null
  // HUD box in the same normalised device coordinates as everything below
  return {
    x0: ((h.left - c.left) / c.width) * 2 - 1,
    x1: ((h.right - c.left) / c.width) * 2 - 1,
    y1: 1 - ((h.top - c.top) / c.height) * 2,
    y0: 1 - ((h.bottom - c.top) / c.height) * 2,
    padX: (HUD_CLEAR_PX / c.width) * 2,
    padY: (HUD_CLEAR_PX / c.height) * 2,
  }
}

function FramePatient({ boundsRef, mode }) {
  const { camera, controls, size, gl } = useThree()
  const done = useRef({ bounds: null, w: 0, h: 0 })

  useFrame(() => {
    const bounds = boundsRef.current
    if (!bounds || bounds.isEmpty()) return
    const w = size.width || 0
    const h = size.height || 0
    if (done.current.bounds === bounds && done.current.w === w && done.current.h === h) return
    done.current = { bounds, w, h }
    const view = VIEWS[mode] || VIEWS.bedside
    // Keep the authored height of the look-at point but centre it on the patient, so a body
    // that sits at the head of the bed (the upright case) is not pushed to one side of frame.
    const c = bounds.getCenter(new THREE.Vector3())
    const target = new THREE.Vector3(c.x, view.target[1], c.z)
    const corners = []
    for (let i = 0; i < 8; i++) {
      corners.push(new THREE.Vector3(
        i & 1 ? bounds.max.x : bounds.min.x,
        i & 2 ? bounds.max.y : bounds.min.y,
        i & 4 ? bounds.max.z : bounds.min.z,
      ))
    }
    // radius of a sphere around the look-at point that holds the whole body
    let radius = 0
    corners.forEach(c => { radius = Math.max(radius, c.distanceTo(target)) })
    if (radius <= 0) return
    const vFov = THREE.MathUtils.degToRad(camera.fov || 34)
    const aspect = w && h ? w / h : camera.aspect || 1
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
    const halfFov = Math.min(vFov, hFov) / 2
    const dist = (radius / Math.sin(halfFov)) * FRAME_MARGIN
    const dir = new THREE.Vector3().subVectors(camera.position, target)
    if (dir.lengthSq() < 1e-6) dir.set(1.36, 1.5, 0.58).sub(target)
    dir.normalize()
    camera.position.copy(target).addScaledVector(dir, dist)
    camera.near = 0.03
    camera.far = 80
    camera.updateProjectionMatrix()
    camera.lookAt(target)

    // Slip past the HUD chip. The "Phase n/m" box is pinned to the top-left corner of
    // the canvas and on a narrow screen the patient's head ends up underneath it, so
    // the body is shifted down (and, if it still collides, sideways) inside the frame
    // until it clears the chip. Only the look-at point moves: orbit and zoom are free.
    const project = () => {
      camera.updateMatrixWorld(true)
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9
      corners.forEach((p) => {
        const v = p.clone().project(camera)
        minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x)
        minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y)
      })
      return { minX, maxX, minY, maxY }
    }
    const shift = (dxNdc, dyNdc, at) => {
      const halfH = Math.tan(vFov / 2) * at
      const halfW = halfH * aspect
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
      const d = new THREE.Vector3()
        .addScaledVector(right, -dxNdc * halfW)
        .addScaledVector(up, -dyNdc * halfH)
      target.add(d)
      camera.position.add(d)
      camera.lookAt(target)
    }
    const hud = hudRect(gl?.domElement)
    let box = project()
    if (hud) {
      const hits = (b) => !(b.maxX < hud.x0 - hud.padX || b.minX > hud.x1 + hud.padX ||
                            b.maxY < hud.y0 - hud.padY || b.minY > hud.y1 + hud.padY)
      for (let i = 0; i < 3 && hits(box); i++) {
        // drop the patient below the chip while there is room, otherwise slide right
        const down = Math.max(0, box.maxY - (hud.y0 - hud.padY))
        const rightBy = Math.max(0, (hud.x1 + hud.padX) - box.minX)
        if (box.minY - down > -0.98) {
          shift(0, -down, camera.position.distanceTo(target))
        } else if (box.maxX + rightBy < 0.98) {
          shift(rightBy, 0, camera.position.distanceTo(target))
        } else {
          break
        }
        box = project()
      }
    }
    if (controls?.target) {
      controls.target.copy(target)
      controls.update?.()
    }
    // Read back where the posed body lands on screen (normalised device coordinates, so
    // -1..1 is exactly the canvas). Used by the case view's own verification run to prove
    // nothing - head included - is clipped at the frame edge.
    try {
      const { minX, maxX, minY, maxY } = box
      window.__fc3dfit = {
        ndc: [minX, maxX, minY, maxY].map(n => +n.toFixed(3)),
        dist: +dist.toFixed(2),
        aspect: +aspect.toFixed(2),
        fits: minX > -1 && maxX < 1 && minY > -1 && maxY < 1,
        hud: hud ? [hud.x0, hud.x1, hud.y0, hud.y1].map(n => +n.toFixed(2)) : null,
        hudOverlap: hud
          ? !(maxX < hud.x0 - hud.padX || minX > hud.x1 + hud.padX ||
              maxY < hud.y0 - hud.padY || minY > hud.y1 + hud.padY)
          : null,
      }
    } catch {}
  })
  return null
}


// Orbit distances sized from the room the camera is standing in. The
// resuscitation bay is about half the size of the low-acuity ward, so one
// shared 7 m radius let the camera swing out through its partition and walls.
// The radius is measured to the nearest wall, and never allowed to shrink below
// the authored default framing or to grow so far that the camera sits on a wall.
function bayOrbitLimits(box, view) {
  const t = view.target
  const startDist = Math.hypot(
    view.pos[0] - t[0],
    view.pos[1] - t[1],
    view.pos[2] - t[2]
  )
  const minDistance = Math.max(view.mind, 1.35)
  let maxDistance = view.maxd
  if (box && !box.isEmpty()) {
    const wall = Math.min(
      t[0] - box.min.x,
      box.max.x - t[0],
      t[2] - box.min.z,
      box.max.z - t[2]
    )
    if (isFinite(wall) && wall > 0) {
      maxDistance = Math.min(view.maxd, Math.max(startDist + 0.6, wall - 0.8))
    }
  }
  return { minDistance, maxDistance }
}

// Keep the camera inside the room it is standing in. A radius clamp has to use
// the nearest wall in every direction, which is far too tight in a bay with a
// partition (and would shrink the authored default framing), so instead the
// camera position itself is clamped into the loaded bay's own box each frame.
// Cheap, per bay, and it cannot pass through a wall in any direction.
function ClampCameraToBay({ box }) {
  const { camera, controls } = useThree()
  useFrame(() => {
    if (!box || box.isEmpty()) return
    const m = 0.3
    const floor = Math.max(box.min.y, 0) + 0.35
    const minX = box.min.x + m
    const maxX = box.max.x - m
    const maxY = box.max.y - m
    const minZ = box.min.z + m
    const maxZ = box.max.z - m
    const p = camera.position
    const nx = Math.min(Math.max(p.x, minX), maxX)
    const ny = Math.min(Math.max(p.y, floor), maxY)
    const nz = Math.min(Math.max(p.z, minZ), maxZ)
    if (nx !== p.x || ny !== p.y || nz !== p.z) {
      p.set(nx, ny, nz)
      if (controls && controls.update) controls.update()
    }
  })
  return null
}

export default function FullCodeModel({
  patient = 'male',
  mode = 'patient',
  heightM = 1.75,
  onStatus,
  className,
  distress = 0,
  posture = 'supine',
  scene = 'low-acuity',
  canvasLabel,
  children,
}) {
  const model = PATIENT_MODELS[patient] || PATIENT_MODELS.male
  const key = mode === 'bay' ? 'bay' : 'bedside'
  const boundsRef = useRef(null)
  // Bounding box of the ward bay that is actually loaded, used to keep the
  // camera inside that room.
  const [bayBox, setBayBox] = useState(null)
  const onBayBounds = useCallback(box => setBayBox(box), [])
  const orbit = bayOrbitLimits(bayBox, VIEWS[key])
  const canvasRef = useRef(null)
  const label =
    canvasLabel ||
    (UPRIGHT_POSTURES.has(posture)
      ? '3D view of the patient sitting forward on the edge of the bed in the tripod posture, head up and legs hanging down, with the ward bay around them. Drag to orbit the view.'
      : '3D view of the patient lying in the bed with the ward bay around them. Drag to orbit the view.')

  // The accessible name has to sit on the <canvas> itself: a wrapping group is not
  // enough for a screen reader to announce the 3D view, and the canvas R3F creates
  // has no role or label of its own. onCreated covers the initial mount (including
  // React strict-mode remounts), the effect covers the label changing later.
  const applyCanvasA11y = useCallback((el) => {
    if (!el) return
    el.setAttribute('role', 'img')
    el.setAttribute('aria-label', label)
    el.setAttribute('aria-roledescription', 'interactive 3D patient view')
  }, [label])

  useEffect(() => {
    applyCanvasA11y(canvasRef.current || document.querySelector('.viewport3d canvas'))
  }, [applyCanvasA11y])

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 34, position: VIEWS[key].pos, near: 0.03, far: 80 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block' }}
      onCreated={({ gl }) => {
        canvasRef.current = gl.domElement
        applyCanvasA11y(gl.domElement)
      }}
    >
      <Suspense fallback={null}>
        <SceneLights />
        <Rig mode={key} />
        <WardBay distress={distress} scene={scene} onBounds={onBayBounds} />
        <ClampCameraToBay box={bayBox} />
        <BedPatient
          bodyUrl={model.url}
          heightM={heightM}
          onStatus={onStatus}
          distress={distress}
          posture={posture}
          onBounds={(b) => { boundsRef.current = b }}
        />
        <FramePatient boundsRef={boundsRef} mode={key} />
        {children}
        <OrbitControls
          enablePan={false}
          enableRotate
          minDistance={orbit.minDistance}
          maxDistance={orbit.maxDistance}
          target={VIEWS[key].target}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2 - 0.03}
          makeDefault
        />
      </Suspense>
    </Canvas>
  )
}
