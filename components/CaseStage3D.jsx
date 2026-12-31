'use client'
import FullCodeModel from './FullCodeModel'
import CaseSignLabels from './CaseSignLabels'
import SceneErrorBoundary from './SceneErrorBoundary'
import { signLabels } from '../lib/signLabels'
import { caseScene } from '../lib/caseScene'

// The case view renders the same exported Full Code asset on the same bedside camera as
// /chart/bay-2 (FullCodeModel mode="patient" uses VIEWS.bedside for both routes).
// Findings the case text states appear as small dots on the matching bone; the wording opens
// on click/tap so nothing is printed over the patient. `posture` decides how the body is
// bedded: 'supine' by default, 'tripod' for a patient who sits forward instead of lying flat.
export default function CaseStage3D({ presentation = null, heightM = 1.75, distress = 0, caseId = '', posture = 'supine', scene }) {
  const labels = signLabels(presentation)
  const posed = posture || presentation?.posture || 'supine'
  const sceneToUse = scene || caseScene(caseId)

  // Screen readers cannot read a WebGL canvas, so the scene describes itself in words: the pose,
  // the body, and how many finding markers are openable. The marker buttons stay real buttons
  // inside this group, which is why it is a group with a label rather than role="img" (an img
  // role would flatten those buttons out of the accessibility tree).
  const poseText = posed === 'tripod'
    ? 'sitting forward on the edge of the bed in the tripod posture, head up, mouth open, legs hanging down'
    : 'lying supine in bed'
  const count = labels.length
  const sceneLabel = count
    ? `3D patient view. The patient is ${poseText}. ${count} finding marker${count === 1 ? '' : 's'} on the body can be opened for a description.`
    : `3D patient view. The patient is ${poseText}.`

  return (
    <div
      className="stage3d"
      style={{ position: 'absolute', inset: 0 }}
      role="group"
      aria-label={sceneLabel}
      data-posture={posed}
    >
      <SceneErrorBoundary
        resetKey={`${caseId}:${posed}`}
        fallback={
          <div className="stage3d-fallback">
            <b>3D patient unavailable on this device</b>
            <span>The case text above carries every finding. Continue with the panel on the right.</span>
          </div>
        }
      >
        <FullCodeModel
          mode="patient"
          heightM={heightM}
          distress={distress}
          posture={posed}
          scene={sceneToUse}
          canvasLabel={`${sceneLabel} ${
            count ? 'The markers are buttons next to this image.' : ''
          } Drag to orbit the 3D view.`}
        >
          <CaseSignLabels labels={labels} />
        </FullCodeModel>
      </SceneErrorBoundary>
    </div>
  )
}
