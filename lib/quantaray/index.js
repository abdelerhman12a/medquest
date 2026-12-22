// Aggregates the 30 Quantaray general bacteriology scenarios into the roster shape
// lib/cases.js already uses, and fails loudly if a scenario is malformed.
import { QUANTARAY_SOURCE, assemble } from './assemble.js'
import { QUANTARAY_1_5, QUANTARAY_1_5_SPECS } from './part1.js'
import { PART2, PART2_SPECS } from './part2.js'
import { PART3, PART3_SPECS } from './part3.js'
import { PART4, PART4_SPECS } from './part4.js'
import { PART5, PART5_SPECS } from './part5.js'
import { PART6, PART6_SPECS } from './part6.js'

export const QUANTARAY_CASES = [
  ...QUANTARAY_1_5,
  ...PART2,
  ...PART3,
  ...PART4,
  ...PART5,
  ...PART6,
]

// The authored specs behind QUANTARAY_CASES, in the same order. The /audit answer-key route
// reads these so a reviewer sees the authored wording (organism named) instead of the learner
// copy that stages 1-2 scrub.
export const QUANTARAY_SPECS = [
  ...QUANTARAY_1_5_SPECS,
  ...PART2_SPECS,
  ...PART3_SPECS,
  ...PART4_SPECS,
  ...PART5_SPECS,
  ...PART6_SPECS,
]

// Same 30 cases assembled with the leak scrubber off. Only /audit consumes this; the learner
// payload above is untouched.
export const QUANTARAY_REVEALED_CASES = QUANTARAY_SPECS.map(spec => assemble(spec, { reveal: true }))

export { QUANTARAY_SOURCE }

export const QUANTARAY_SECTION = {
  id: 'quantaray-bacteriology',
  label: 'Quantaray Bacteriology',
  title: 'Quantaray General Bacteriology Scenarios',
  blurb:
    'Thirty clinical decision trees from the Quantaray general bacteriology matrix, each played as four decision points on the same engine as the built-in cases.',
  source: QUANTARAY_SOURCE,
}

const ORGANISM_WORDS = [
  'escherichia',
  'coli',
  'staphylococcus',
  'aureus',
  'streptococcus',
  'pyogenes',
  'pneumoniae',
  'meningitidis',
  'neisseria',
  'gonorrhoeae',
  'corynebacterium',
  'diphtheriae',
  'clostridium',
  'tetani',
  'tetanolysin',
  'tetanospasmin',
  'helveticus',
  'vibrio',
  'cholerae',
  'pseudomonas',
  'aeruginosa',
  'acinetobacter',
  'baumannii',
  'helicobacter',
  'pylori',
  'haemophilus',
  'influenzae',
  'bordetella',
  'pertussis',
  'salmonella',
  'typhi',
  'shigella',
  'campylobacter',
  'jejuni',
  'klebsiella',
  'yersinia',
  'pestis',
  'enterocolitica',
  'brucella',
  'francisella',
  'tularensis',
  'bacillus anthracis',
  'anthracis',
  'listeria',
  'monocytogenes',
  'mycobacterium',
  'tuberculosis',
  'leprae',
  'mycoplasma',
  'chlamydia',
  'trachomatis',
  'psittaci',
  'chlamydophila',
  'rickettsia',
  'rickettsii',
  'coxiella',
  'burnetii',
  'treponema',
  'pallidum',
  'leptospira',
  'interrogans',
  'actinomyces',
  'israelii',
  'nocardia',
  'asteroides',
  'borrelia',
  'bacteroides',
  'legionella',
  'moraxella',
  'catarrhalis',
  'enterococcus',
  'faecalis',
]

// Words that would hand the learner the answer before the case closes: the
// organism, its genus, and the eponymous disease names built from it.
function leaks(text) {
  if (!text) return []
  const lower = String(text).toLowerCase()
  const hits = []
  for (const word of ORGANISM_WORDS) {
    const re = new RegExp(`(^|[^a-z])${word}([^a-z]|$)`)
    if (re.test(lower)) hits.push(word)
  }
  for (const phrase of ['leprosy', 'psittacosis', 'actinomycosis', 'nocardiosis', 'q fever', 'weil disease', 'syphilis']) {
    if (lower.includes(phrase)) hits.push(phrase)
  }
  return hits
}

// Genus stems, organism-derived adjectives (mycobacterial, treponemal) and eponymous tests
// (lepromin) that would point at the agent if they appeared before the case closes.
const ORGANISM_STEM =
  /(mycobact\w*|treponem\w*|leprom\w*|pseudomon\w*|staphylococ\w*|streptococ\w*|enterococ\w*|pneumococ\w*|meningococ\w*|gonococ\w*|haemophil\w*|klebsiell\w*|salmonell\w*|shigell\w*|vibrion?\w*|campylobact\w*|helicobact\w*|clostridi\w*|bacill\w* anthrac\w*|bordetell\w*|corynebact\w*|brucell\w*|francisell\w*|coxiell\w*|rickettsi\w*|leptospir\w*|borreli\w*|listeri\w*|nocardi\w*|actinomyc\w*|chlamyd\w*|mycoplasm\w*|legionell\w*|yersini\w*|pasteurell\w*)/i

export function auditQuantaray() {
  const problems = []
  const seen = new Set()

  if (QUANTARAY_CASES.length !== 30) {
    problems.push(`expected 30 scenarios, got ${QUANTARAY_CASES.length}`)
  }

  for (const c of QUANTARAY_CASES) {
    if (seen.has(c.id)) problems.push(`duplicate id ${c.id}`)
    seen.add(c.id)

    if (!c.title || !c.vignette) problems.push(`${c.id}: missing title or vignette`)
    // The open case object carries the organism for the answer payload, but the flag that
    // makes publicCase() withhold it must be set, and the roster must not read it.
    if (!c.hiddenOrganism) problems.push(`${c.id}: hiddenOrganism flag missing`)
    if (!c.organism) problems.push(`${c.id}: no organism recorded for the case-close reveal`)
    if (c.stages.length !== 4) problems.push(`${c.id}: expected 4 stages, got ${c.stages.length}`)
    if (!c.pearls || c.pearls.length < 2) problems.push(`${c.id}: needs at least 2 teaching pearls`)
    if (!c.outcome || !c.outcomeLost) problems.push(`${c.id}: missing outcome or outcomeLost`)

    // What a learner can read BEFORE committing to the diagnosis: the vignette, the visible
    // findings, and the assessment + investigations stages (prompt, all three option texts,
    // and the correct option's feedback and teaching line). Wrong-answer feedback is excluded
    // on purpose: it is written to teach look-alike organisms and never names this agent.
    // The id is the /case/<id> URL slug and the source line is echoed on the roster, so both
    // are learner-visible before the case closes and must not name the agent either.
    const preClose = [c.id, c.title, c.source || '', c.vignette, ...(c.presentation?.inspection || [])]
    c.stages.forEach((s, i) => {
      if (!s.prompt) problems.push(`${c.id} stage ${i + 1}: missing prompt`)
      if (s.options.length !== 3) problems.push(`${c.id} stage ${i + 1}: expected 3 options, got ${s.options.length}`)
      const correct = s.options.filter((o) => o.correct)
      if (correct.length !== 1) problems.push(`${c.id} stage ${i + 1}: expected exactly 1 correct option, got ${correct.length}`)
      if (!s.explain) problems.push(`${c.id} stage ${i + 1}: missing teaching note`)
      for (const o of s.options) {
        if (o.chartLabel) problems.push(`${c.id} stage ${i + 1}: option ${o.id} has a chartLabel (chart leaks)`)
      }
      // Only the correct option's own text and feedback plus the prompt and teaching note
      // are read before the diagnosis is committed; the two distractors are morphology
      // descriptions written to contrast look-alike organisms.
      if (i < 2) {
        preClose.push(s.prompt, s.explain || '')
        for (const o of correct) preClose.push(o.text, o.feedback || '')
      }
    })

    if (/^(q|quantaray-)/.test(c.id) === false) problems.push(`${c.id}: unexpected id shape`)
    // Organism-derived adjectives and eponymous tests hint as hard as the binomial itself.
    const stem = preClose.join(' \n ').match(ORGANISM_STEM)
    if (stem) problems.push(`${c.id}: pre-close organism stem -> ${stem[0]}`)
    const hit = leaks(preClose.join(' \n '))
    if (hit.length) problems.push(`${c.id}: pre-close organism leak -> ${[...new Set(hit)].join(', ')}`)

    // No numbers that read as a dose, volume or rate anywhere in the engine content.
    const all = [c.vignette, ...c.stages.flatMap((s) => [s.prompt, s.explain || '', ...s.options.flatMap((o) => [o.text, o.feedback || ''])])]
    const numeric = all.join(' \n ').match(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|mL|units|IU|mmol)\b(?![\w/])/gi)
    if (numeric) problems.push(`${c.id}: numeric dose or volume in stage content -> ${[...new Set(numeric)].join(', ')}`)
  }

  return { count: QUANTARAY_CASES.length, problems }
}

