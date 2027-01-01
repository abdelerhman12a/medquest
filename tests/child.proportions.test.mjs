// Runs the real adult rig and lying clip through the child builder, without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { childProfile, reproportion, headsTall, anchorLines } from '../components/childProportions.mjs'
import { patientHeightM } from '../lib/heightForAge.js'

globalThis.self ??= globalThis
globalThis.ProgressEvent ??= class extends Event {}

async function load(name, { animationsOnly = false } = {}) {
  const dir = new URL('../public/fullcode3d/patients/', import.meta.url)
  const json = JSON.parse(readFileSync(new URL(`${name}.gltf`, dir), 'utf8'))
  delete json.images
  delete json.textures
  delete json.samplers
  if (animationsOnly) {
    // the clip library's meshes are Draco-compressed and not needed here
    delete json.meshes
    delete json.skins
    delete json.extensionsRequired
    delete json.extensionsUsed
    for (const n of json.nodes) { delete n.mesh; delete n.skin }
  }
  json.materials = json.materials?.map(m => ({ name: m.name }))
  json.buffers[0].uri = `data:application/octet-stream;base64,${readFileSync(new URL(`${name}.bin`, dir)).toString('base64')}`
  return new GLTFLoader().parseAsync(JSON.stringify(json), '')
}

const master = await load('Master', { animationsOnly: true })
const lying = master.animations.find(c => c.name === 'LyingDown_Rest')
const bonesOf = root => {
  const map = new Map()
  root.traverse(o => { if (o.isBone) map.set(o.name, o) })
  return map
}

test('ages map to heights, and adults are left alone', () => {
  assert.equal(patientHeightM(0), 0.75)
  assert.ok(patientHeightM(4) > 0.95 && patientHeightM(4) < 1.1)
  assert.equal(patientHeightM(30), 1.75)
  assert.equal(childProfile(30), null)
})

for (const [body, age, heads] of [['Elliot', 4, 5], ['Claire', 4, 5], ['Elliot', 0, 4]]) {
  test(`${body} at age ${age} is a different shape, about 1:${heads}`, async () => {
    const adult = await load(body)
    const { scene } = await load(body)
    const child = reproportion(scene, childProfile(age))
    assert.ok(child.adultHeads > 6.3, `adult measures ${child.adultHeads}`)
    assert.ok(Math.abs(headsTall(scene).heads - heads) < 0.15, `child measures ${headsTall(scene).heads}`)

    const leg = root => {
      const b = bonesOf(root)
      const at = n => b.get(n).getWorldPosition(new THREE.Vector3())
      return (at('thighL').distanceTo(at('shinL')) + at('shinL').distanceTo(at('footL'))) / headsTall(root).height
    }
    adult.scene.updateMatrixWorld(true)
    assert.ok(leg(scene) < leg(adult.scene), 'legs are relatively shorter')

    // the retargeted clip must keep the child's bone lengths instead of restoring adult ones
    const rest = new Map([...bonesOf(scene)].map(([n, b]) => [n, b.position.length()]))
    const mixer = new THREE.AnimationMixer(scene)
    mixer.clipAction(child.retarget(lying)).play()
    mixer.update(0)
    for (const name of ['forearmL', 'handL', 'shinL', 'footL']) {
      const b = bonesOf(scene).get(name)
      assert.ok(Math.abs(b.position.length() - rest.get(name)) < 0.02, name)
    }
  })
}

test('line ends near the arm stay on the child; the far ends stay where the adult has them', async () => {
  const adult = await load('Elliot')
  const { scene } = await load('Elliot')
  reproportion(scene, childProfile(4))
  adult.scene.updateMatrixWorld(true)
  const mesh = (root, name) => { let m; root.traverse(o => { if (o.name === name) m = o }); return m }
  const gap = () => {
    // smallest distance from the left IV dongle to the child's skin
    const dongle = mesh(scene, 'IVDongleAccessory_L'), skin = mesh(scene, 'ElliotBase')
    let best = Infinity
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    for (let i = 0; i < dongle.geometry.attributes.position.count; i += 10) {
      a.fromBufferAttribute(dongle.geometry.attributes.position, i).applyMatrix4(dongle.bindMatrix)
      for (let j = 0; j < skin.geometry.attributes.position.count; j += 3) {
        b.fromBufferAttribute(skin.geometry.attributes.position, j).applyMatrix4(skin.bindMatrix)
        best = Math.min(best, a.distanceTo(b))
      }
    }
    return best
  }
  assert.ok(gap() < 0.03, `dongle is ${gap()} m from the skin`)
  // bed both bodies the same way: child scaled to 1.03 m, heads together
  const childGroup = new THREE.Group()
  childGroup.add(scene)
  childGroup.scale.setScalar(1.03 / 1.75)
  const moved = anchorLines(scene, adult.scene)
  assert.ok(moved > 0, 'some line vertices are anchored to the equipment side')
  assert.ok(gap() < 0.03, 'anchoring leaves the arm end alone')

  // the outermost point of the long defibrillator lead is drawn exactly where the adult draws it
  const lead = mesh(scene, 'DefibrillatorWire'), source = mesh(adult.scene, 'DefibrillatorWire')
  let far = 0, top = -Infinity
  const p = new THREE.Vector3()
  for (let i = 0; i < source.geometry.attributes.position.count; i++) {
    p.fromBufferAttribute(source.geometry.attributes.position, i)
    if (p.x > top) { top = p.x; far = i }
  }
  const drawn = m => m.getVertexPosition(far, new THREE.Vector3()).applyMatrix4(m.matrixWorld)
  assert.ok(drawn(lead).distanceTo(drawn(source)) < 0.02, `far end is ${drawn(lead).distanceTo(drawn(source))} m away`)
})
