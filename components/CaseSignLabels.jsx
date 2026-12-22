'use client'
import { useEffect, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Findings are pinned on the patient as a small dot, and the wording only appears when the
// student asks for it (click or tap, or keyboard focus + Enter). Before this, every label was
// printed at full size at once, which on a short case canvas covered the patient entirely.
//
// The dot rides the bone the finding belongs to rather than a fixed world coordinate, so it
// stays on the body in any pose (the epiglottitis child is posed sitting forward, not supine)
// and while the camera orbits.
const BONE_FOR = {
  head: 'head',
  neck: 'neck',
  chest: 'spine.003',
  abdomen: 'spine.001',
  legs: 'thigh.L',
  feet: 'foot.L',
  'hand-left': 'hand.L',
  'hand-right': 'hand.R',
  'forearm-left': 'forearm.L',
  'forearm-right': 'forearm.R',
  'foot-left': 'foot.L',
  'foot-right': 'foot.R',
}

function SignMarker({ label, index }) {
  const { scene } = useThree()
  const holder = useRef(null)
  const [open, setOpen] = useState(false)
  const [bone, setBone] = useState(null)
  const want = BONE_FOR[label.anchor] || BONE_FOR.head
  const world = useRef(new THREE.Vector3())

  // The gltf is streamed in, so keep looking until the named bone exists.
  useEffect(() => {
    let found = null
    scene.traverse((o) => {
      if (!found && o.isBone && o.name === want) found = o
    })
    setBone(found)
  }, [scene, want])

  useFrame(() => {
    if (!holder.current) return
    if (bone) {
      bone.getWorldPosition(world.current)
      holder.current.position.copy(world.current)
    } else {
      holder.current.position.set(...label.at)
    }
  })

  return (
    <group ref={holder}>
      <Html center zIndexRange={[30, 0]} style={{ pointerEvents: 'auto' }}>
        <div className={`signmark${open ? ' is-open' : ''}`}>
          <button
            type="button"
            className="signmark-dot"
            aria-label={`Finding ${index + 1}: ${label.text}`}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
            }}
          >
            <span aria-hidden="true" />
          </button>
          <span className="signmark-label" role="status" hidden={!open}>
            {label.text}
          </span>
        </div>
      </Html>
    </group>
  )
}

export default function CaseSignLabels({ labels }) {
  if (!labels || !labels.length) return null
  return (
    <>
      {labels.map((l, i) => (
        <SignMarker key={l.id} label={l} index={i} />
      ))}
    </>
  )
}

