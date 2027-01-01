// Builds a child body from the adult Full Code rig. This is a change of shape, not of scale:
// joints move to child segment lengths, vertices follow by their skin weights, the skull and
// jaw are reshaped, and clip translations are retargeted to the new bone lengths.
// The numbers are teaching approximations, not reviewed anthropometry (see docs/child-model.md).
import * as THREE from 'three'

const ADULT_AGE = 16
//  age  heads  legs  arms  neck  girth  face
const TABLE = [
  [0,    4,     0.72, 0.82, 0.6,  1.18,  0.82],
  [4,    5,     0.84, 0.88, 0.75, 1.1,   0.87],
  [8,    6,     0.93, 0.95, 0.9,  1.04,  0.93],
  [12,   6.75,  0.98, 0.98, 0.96, 1.01,  0.97],
]
const LINE_MESH = /wire|dongle|tube|monitoraccessory/i

export function childProfile(ageYears) {
  if (!Number.isFinite(ageYears) || ageYears >= ADULT_AGE) return null
  const rows = [...TABLE, [ADULT_AGE, 7.5, 1, 1, 1, 1, 1]]
  const hi = Math.max(1, rows.findIndex(r => r[0] >= ageYears))
  const [a, b] = [rows[hi - 1], rows[hi]]
  const t = Math.min(1, Math.max(0, (ageYears - a[0]) / (b[0] - a[0])))
  const [, heads, legs, arms, neck, girth, face] = a.map((v, i) => v + (b[i] - v) * t)
  return { ageYears, heads, legs, arms, neck, girth, face }
}

// three.js strips the dots from names: "upper_arm.L" arrives as "upper_armL".
const region = bone => {
  for (let b = bone; b?.isBone; b = b.parent) if (b.name === 'head') return 'head'
  if (/^(thigh|shin|foot|toe)/.test(bone.name)) return 'legs'
  if (/^(shoulder|upper_?arm|forearm|wrist|hand|palm|f_|thumb|control_f)/.test(bone.name)) return 'arms'
  return bone.name === 'neck' ? 'neck' : 'trunk'
}

function skinned(root) {
  const out = []
  root.traverse(o => { if (o.isSkinnedMesh) out.push(o) })
  return out
}

// The rig's rest pose is Z-up (the lying clips lay it down), so all the shape work happens in
// an upright space, derived from the skeleton: +Y from the soles to the head, +Z to the front.
function upright(mesh) {
  const at = name => {
    const i = mesh.skeleton.bones.findIndex(b => b.name === name)
    return new THREE.Vector3().setFromMatrixPosition(mesh.skeleton.boneInverses[i].clone().invert())
  }
  const up = at('head').sub(at('footL'))
  return up.z > Math.abs(up.y) ? new THREE.Matrix4().makeRotationX(-Math.PI / 2) : new THREE.Matrix4()
}
const meshSpace = mesh => upright(mesh).multiply(mesh.bindMatrix)
const bindPoint = (mesh, i, space) => new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i).applyMatrix4(space)

function influences(mesh, i) {
  const { skinIndex, skinWeight } = mesh.geometry.attributes
  const out = []
  for (let k = 0; k < 4; k++) {
    const w = skinWeight.getComponent(i, k)
    if (w > 0) out.push([mesh.skeleton.bones[skinIndex.getComponent(i, k)], w])
  }
  return out
}

const dominant = (mesh, i) => influences(mesh, i).sort((a, b) => b[1] - a[1])[0]?.[0]

// Skin only: the lines and clothes must not count towards height or head size.
const skinMeshes = root => skinned(root).filter(m => /(Base|Body_Default)/i.test(m.name) && !LINE_MESH.test(m.name))

/** Crown, chin and sole heights of a set of positions, giving height in head lengths. */
export function headsTall(root) {
  root.updateMatrixWorld(true)
  let top = -Infinity, sole = Infinity, chin = Infinity
  const meshes = skinMeshes(root).length ? skinMeshes(root) : skinned(root)
  for (const mesh of meshes) {
    const space = meshSpace(mesh)
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      const y = bindPoint(mesh, i, space).y
      top = Math.max(top, y)
      sole = Math.min(sole, y)
      if (/^(jaw|lower_lip)/.test(dominant(mesh, i)?.name || '')) chin = Math.min(chin, y)
    }
  }
  return { height: top - sole, head: top - chin, heads: (top - sole) / (top - chin) }
}

/**
 * Reshape a freshly cloned body IN PLACE. Returns `retarget(clip)`; the caller must play the
 * retargeted clip, because the source clips carry adult bone lengths as translations.
 */
export function reproportion(root, profile) {
  root.updateMatrixWorld(true)
  const meshes = skinned(root)
  const toUpright = upright(meshes[0])
  const rootInverse = toUpright.clone().multiply(root.matrixWorld.clone().invert())
  const bind = new Map() // bone -> bind-pose matrix in upright space
  for (const mesh of meshes) {
    mesh.skeleton.bones.forEach((bone, i) => {
      if (!bind.has(bone)) bind.set(bone, toUpright.clone().multiply(mesh.skeleton.boneInverses[i].clone().invert()))
    })
  }
  const bones = []
  root.traverse(o => { if (o.isBone) bones.push(o) }) // parents come before children
  const parentBind = bone => bind.get(bone.parent) || rootInverse.clone().multiply(bone.parent.matrixWorld)
  for (const bone of bones) {
    if (!bind.has(bone)) bind.set(bone, parentBind(bone).clone().multiply(bone.matrix))
  }
  const oldPos = new Map(bones.map(b => [b, new THREE.Vector3().setFromMatrixPosition(bind.get(b))]))
  const oldLocal = new Map(bones.map(b => {
    const local = parentBind(b).clone().invert().multiply(bind.get(b))
    return [b, new THREE.Vector3().setFromMatrixPosition(local)]
  }))

  const before = headsTall(root)
  const axis = new Map(bones.map(b => {
    const kid = b.children.find(c => c.isBone && oldPos.get(c).distanceTo(oldPos.get(b)) > 0.02)
    const from = kid ? oldPos.get(kid) : oldPos.get(b)
    const to = kid ? oldPos.get(b) : oldPos.get(b.parent) || oldPos.get(b).clone().setY(0)
    return [b, from.clone().sub(to).normalize()]
  }))

  const head = bones.find(b => b.name === 'head')
  const eyes = bones.filter(b => /^eyeball[LR]$/.test(b.name))

  const build = headK => {
    const factors = bone => {
      const r = region(bone)
      if (r === 'head') return [headK, headK]
      if (r === 'legs') return [profile.legs, profile.girth * profile.legs]
      if (r === 'arms') return [profile.arms, profile.girth * profile.arms]
      if (r === 'neck') return [profile.neck, 1]
      return [1, 1 + (profile.girth - 1) * 0.6]
    }
    // Offset from a joint: `len` along the bone, `girth` across it.
    const stretch = (bone, offset) => {
      const [len, girth] = factors(bone)
      const along = axis.get(bone).clone().multiplyScalar(offset.dot(axis.get(bone)))
      return offset.clone().sub(along).multiplyScalar(girth).addScaledVector(along, len)
    }
    const newPos = new Map()
    for (const bone of bones) {
      const p = bone.parent
      newPos.set(bone, newPos.has(p)
        ? newPos.get(p).clone().add(stretch(p, oldPos.get(bone).clone().sub(oldPos.get(p))))
        : oldPos.get(bone).clone())
    }
    const move = (bone, v) => newPos.get(bone).clone().add(stretch(bone, v.clone().sub(oldPos.get(bone))))

    // Child skull and jaw: a rounder cranium, a shorter and shallower face below the eyes.
    const eyeY = eyes.length ? eyes.reduce((s, e) => s + newPos.get(e).y, 0) / eyes.length : null
    const skull = v => {
      if (eyeY === null) return v
      const c = newPos.get(head)
      const under = v.y < eyeY
      return new THREE.Vector3(
        c.x + (v.x - c.x) * (under ? 0.5 + profile.face / 2 : 2 - profile.face ** 0.5),
        under ? eyeY + (v.y - eyeY) * profile.face : v.y,
        c.z + (v.z - c.z) * (under ? 0.5 + profile.face / 2 : 1),
      )
    }
    for (const bone of bones) if (region(bone) === 'head' && bone !== head) newPos.set(bone, skull(newPos.get(bone)))
    return { newPos, move, skull }
  }

  const geometries = new Map(meshes.map(m => [m, m.geometry]))
  const apply = ({ move, skull }) => {
    for (const mesh of meshes) {
      mesh.geometry = geometries.get(mesh).clone()
      const position = mesh.geometry.attributes.position
      const source = geometries.get(mesh).attributes.position
      const space = meshSpace(mesh)
      const inverse = space.clone().invert()
      for (let i = 0; i < position.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(source, i).applyMatrix4(space)
        const out = new THREE.Vector3()
        let total = 0, headWeight = 0
        for (const [bone, w] of influences(mesh, i)) {
          out.addScaledVector(move(bone, v), w)
          total += w
          if (region(bone) === 'head') headWeight += w
        }
        if (!total) continue
        out.divideScalar(total)
        if (headWeight) out.lerp(skull(out.clone()), headWeight / total)
        out.applyMatrix4(inverse)
        position.setXYZ(i, out.x, out.y, out.z)
      }
      mesh.geometry.computeBoundingBox()
      mesh.geometry.computeBoundingSphere()
    }
  }

  // Size the head so the finished body is exactly `profile.heads` head lengths tall.
  let headK = 1, shape
  for (let pass = 0; pass < 3; pass++) {
    shape = build(headK)
    apply(shape)
    const now = headsTall(root)
    headK *= (now.height - now.head) / (now.head * (profile.heads - 1))
  }
  shape = build(headK)
  apply(shape)

  const newBind = new Map(bones.map(b => [b, bind.get(b).clone().setPosition(shape.newPos.get(b))]))
  const newLocal = new Map()
  for (const bone of bones) {
    const parent = newBind.get(bone.parent) || rootInverse.clone().multiply(bone.parent.matrixWorld)
    const local = parent.clone().invert().multiply(newBind.get(bone))
    local.decompose(bone.position, bone.quaternion, bone.scale)
    newLocal.set(bone, bone.position.clone())
  }
  for (const mesh of meshes) {
    const inverses = mesh.skeleton.bones.map(b => newBind.get(b).clone().invert().multiply(toUpright))
    mesh.bind(new THREE.Skeleton(mesh.skeleton.bones, inverses), mesh.bindMatrix)
  }
  root.updateMatrixWorld(true)

  const byName = new Map(bones.map(b => [b.name, b]))
  const retarget = clip => {
    const tracks = clip.tracks.map(track => {
      const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(track.name)
      const bone = byName.get(nodeName)
      if (propertyName !== 'position' || !bone) return track
      const from = oldLocal.get(bone), to = newLocal.get(bone)
      const ratio = from.length() > 1e-6 ? to.length() / from.length() : 1
      const out = track.clone()
      for (let i = 0; i < out.values.length; i += 3) {
        const v = new THREE.Vector3().fromArray(out.values, i).sub(from).multiplyScalar(ratio).add(to)
        v.toArray(out.values, i)
      }
      return out
    })
    return new THREE.AnimationClip(clip.name, clip.duration, tracks)
  }

  return { retarget, headScale: headK, adultHeads: before.heads, ...headsTall(root) }
}

// The matrix that takes a rest-mesh vertex to where the current pose draws it.
function posedMatrix(mesh, i) {
  const { skinIndex, skinWeight } = mesh.geometry.attributes
  const sum = new Array(16).fill(0)
  const m = new THREE.Matrix4()
  let total = 0
  for (let k = 0; k < 4; k++) {
    const w = skinWeight.getComponent(i, k)
    if (!w) continue
    const b = skinIndex.getComponent(i, k)
    m.multiplyMatrices(mesh.skeleton.bones[b].matrixWorld, mesh.skeleton.boneInverses[b])
    for (let e = 0; e < 16; e++) sum[e] += m.elements[e] * w
    total += w
  }
  if (!total) return null
  return mesh.matrixWorld.clone()
    .multiply(mesh.bindMatrixInverse)
    .multiply(new THREE.Matrix4().fromArray(sum.map(e => e / total)))
    .multiply(mesh.bindMatrix)
}

/**
 * A line has a patient end and an equipment end. Shrinking the body must not drag the equipment
 * end with it, so vertices away from the adult skin are drawn where the adult has them.
 * Both roots must already be posed and placed on the bed. Safe to call again.
 */
export function anchorLines(child, adult, near = 0.1, far = 0.4) {
  adult.updateMatrixWorld(true)
  child.updateMatrixWorld(true)
  const skin = []
  for (const mesh of skinMeshes(adult)) {
    const space = meshSpace(mesh)
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += 4) skin.push(bindPoint(mesh, i, space))
  }
  const adultByName = new Map(skinned(adult).map(m => [m.name, m]))
  let moved = 0
  for (const mesh of skinned(child)) {
    const source = adultByName.get(mesh.name)
    if (!source || !LINE_MESH.test(mesh.name)) continue
    const position = mesh.geometry.attributes.position
    const original = (mesh.geometry.userData.original ||= position.clone())
    const space = meshSpace(source)
    for (let i = 0; i < position.count; i++) {
      const rest = bindPoint(source, i, space)
      let d = Infinity
      for (const s of skin) d = Math.min(d, rest.distanceToSquared(s))
      const t = THREE.MathUtils.smoothstep(Math.sqrt(d), near, far)
      if (!t) continue
      const from = posedMatrix(mesh, i), to = posedMatrix(source, i)
      if (!from || !to) continue
      const target = new THREE.Vector3().fromBufferAttribute(source.geometry.attributes.position, i)
        .applyMatrix4(to).applyMatrix4(from.invert())
      const v = new THREE.Vector3().fromBufferAttribute(original, i).lerp(target, t)
      position.setXYZ(i, v.x, v.y, v.z)
      moved++
    }
    position.needsUpdate = true
    mesh.geometry.computeBoundingSphere()
  }
  return moved
}
