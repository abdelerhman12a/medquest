// Map emergency cases to resuscitation bay scene
export const CASE_SCENES = {
  meningococcemia: 'resuscitation',
  diphtheria: 'resuscitation',
  tetanus: 'resuscitation',
}

export function caseScene(caseId) {
  return CASE_SCENES[caseId] || 'low-acuity'
}
