'use client'

// Shared bedside 3D rig.
//
// The light values and the camera stations below are the ones tuned on the clean
// chart route (/chart/bay-2, FullCodeModel). The case route (/case/<id>, ExamRoom)
// imports the same rig instead of keeping its own dark ambient setup, so the
// patient reads identically on both pages: same background, same three-point
// key/fill/rim balance, same exposure, same framing distance.
//
// Anything that changes here changes both routes on purpose.

// Deep navy room tone, dark enough that the ward bay's own textures still read
// as the brightest thing in frame.
export const SCENE_BG = '#0b1524'

// Soft dome for the room plus a key/fill/rim triplet on the bed. The hemisphere
// is what keeps the patient's skin visible in the shaded side of the bed; the
// ambient alone leaves the body a silhouette.
export const SCENE_LIGHTS = {
  hemisphere: { intensity: 0.32, groundColor: '#243449', color: '#eaf2ff' },
  ambient: { intensity: 0.16 },
  directional: [
    { position: [3.2, 4.6, 2.6], intensity: 0.55 },
    { position: [-3.4, 2.6, 1.2], intensity: 0.22, color: '#cfe2ff' },
    { position: [0.4, 2.2, -4.2], intensity: 0.16, color: '#dbe9ff' },
  ],
}

// Camera stations. `bedside` is the three-quarter view that frames a patient in
// bed (Full Code's own Camera0 framing); `bay` pulls back to the whole room.
export const VIEWS = {
  bedside: { pos: [1.36, 1.5, 0.58], target: [-0.04, 0.88, -0.3], fov: 34, mind: 0.7, maxd: 7 },
  bay: { pos: [3.05, 2.35, 3.6], target: [0.05, 0.92, -0.5], fov: 34, mind: 1.4, maxd: 14 },
}

// The case route's own bed runs along X with the patient centred on the origin,
// so its bedside station is the same distance/framing rotated to that bed.
export const ROOM_VIEWS = {
  bedside: { pos: [1.45, 1.42, 1.35], target: [0.02, 0.72, 0], fov: 38, mind: 0.8, maxd: 7 },
  room: { pos: [3.4, 2.6, 4.2], target: [0, 0.7, 0], fov: 50, mind: 1.2, maxd: 8 },
}

export function SceneLights() {
  const { hemisphere, ambient, directional } = SCENE_LIGHTS
  return (
    <>
      <color attach="background" args={[SCENE_BG]} />
      <hemisphereLight intensity={hemisphere.intensity} groundColor={hemisphere.groundColor} color={hemisphere.color} />
      <ambientLight intensity={ambient.intensity} />
      {directional.map((d, i) => (
        <directionalLight key={i} position={d.position} intensity={d.intensity} color={d.color || '#ffffff'} />
      ))}
    </>
  )
}

