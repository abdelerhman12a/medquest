// Expands the authored Quantaray scenario specs into the exact Stage 1/2 case shape used by
// lib/cases.js, so every scenario is a normal playable case: same four decision points
// (assessment, investigations, diagnosis, treatment), same hotspots, same scoring path.
//
// Provenance: the four decision points of each spec follow the decision tree printed in
// "Quantaray Clinical Scenarios Decision Tree Matrix - General Bacteriology" (student-supplied PDF,
// Dec 2026): Phase 1 Clinical Presentation -> Phase 2 Diagnostic Findings -> Phase 3 wrong/correct
// intervention -> Result. Text here is an original educational write-up of those points.
//
// No diagnosis leak: stages 1-3 never name the organism; the name appears only in the treatment
// explanation, the pearls and the case-close reveal. `hiddenOrganism` keeps it off the roster pill.
//
// Vitals are a game mechanic, not a validated physiological model. The baseline is authored per
// scenario; the critical and recovered bands are derived from it so the bands stay proportionate.
export const QUANTARAY_SOURCE =
  'Quantaray Clinical Scenarios Decision Tree Matrix - General Bacteriology (PDF supplied by the student, December 2026)'

// Age bands are shared with the vitals monitor, so a stabilized patient is judged against
// exactly the same reference range that flagged them on admission.
import { ageBand } from '../vitalStatus.js'

const round1 = n => Math.round(n * 10) / 10

// The recovered band used to be one adult set (HR 78, RR 15) for every scenario, so a
// paediatric case was "stabilized" into values that read as bradycardia and bradypnoea
// against its own age band - abnormal badges on the success screen. Anything that falls
// outside the patient's own band is moved to that band's midpoint instead.
const midpoint = r => Math.round((r[0] + r[1]) / 2)
const inside = (value, range) => value >= range[0] && value <= range[1]

const derive = v => ({
  critical: {
    hr: Math.min(210, v.hr + 22),
    bpSys: Math.max(58, v.bpSys - 28),
    bpDia: Math.max(36, v.bpDia - 16),
    rr: v.rr + 8,
    temp: round1(Math.min(41.5, v.temp + 0.7)),
    spo2: Math.max(82, v.spo2 - 6),
  },
  recovered: {
    hr: 78,
    bpSys: 118,
    bpDia: 76,
    rr: 15,
    temp: round1(Math.min(37.0, Math.max(36.6, v.temp - 2.2))),
    spo2: Math.max(97, v.spo2),
  },
})

const HOTSPOTS = ['patient', 'monitor', 'monitor', 'iv']

// Names that would hand the learner the answer. The assessment and investigation stages
// (index 0 and 1) are scrubbed automatically so the case cannot be solved by reading the
// feedback of an earlier step; the organism is named from the diagnosis stage onwards, which
// is the point at which the learner is asked to make the diagnosis itself, and the win screen
// and answer payload carry the full reveal.
const LEAK_WORDS = [
  ['Uropathogenic Escherichia coli', 'the isolate'],
  ['enterohemorrhagic E. coli', 'the isolate'],
  ['Escherichia coli', 'the isolate'],
  ['E. coli', 'the isolate'],
  ['Staphylococcus aureus', 'the isolate'],
  ['S. aureus', 'the isolate'],
  ['Streptococcus pyogenes', 'the isolate'],
  ['Streptococcus pneumoniae', 'the isolate'],
  ['S. pneumoniae', 'the isolate'],
  ['Neisseria meningitidis', 'the isolate'],
  ['N. meningitidis', 'the isolate'],
  ['Neisseria gonorrhoeae', 'the co-infecting diplococcus'],
  ['Corynebacterium diphtheriae', 'the isolate'],
  ['Clostridium tetani', 'the isolate'],
  ['Vibrio cholerae', 'the isolate'],
  ['Vibrio', 'the isolate'],
  ['Pseudomonas aeruginosa', 'the isolate'],
  ['Pseudomonas', 'the non-fermenting rod'],
  ['Acinetobacter baumannii', 'the isolate'],
  ['Acinetobacter', 'the isolate'],
  ['Helicobacter pylori', 'the isolate'],
  ['H. pylori', 'the isolate'],
  ['Haemophilus influenzae', 'the isolate'],
  ['H. influenzae', 'the isolate'],
  ['Bordetella pertussis', 'the isolate'],
  ['B. pertussis', 'the isolate'],
  ['Proteus mirabilis', 'the isolate'],
  ['Proteus', 'the isolate'],
  ['Campylobacter jejuni', 'the isolate'],
  ['Campylobacter', 'the isolate'],
  ['Salmonella Typhi', 'the isolate'],
  ['non-typhoidal Salmonella', 'the isolate'],
  ['Salmonella', 'the isolate'],
  ['Shigella', 'the isolate'],
  ['Klebsiella pneumoniae', 'the isolate'],
  ['Klebsiella', 'the isolate'],
  ['Brucella', 'the isolate'],
  ['Legionella', 'the isolate'],
  ['Mycobacterium tuberculosis', 'the isolate'],
  ['M. tuberculosis', 'the isolate'],
  ['Mycobacterium avium complex', 'the isolate'],
  ['Mycobacterium leprae', 'the isolate'],
  ['M. leprae', 'the isolate'],
  ['Mycoplasma pneumoniae', 'the isolate'],
  ['Mycoplasma', 'the isolate'],
  ['Chlamydia trachomatis', 'the isolate'],
  ['C. trachomatis', 'the isolate'],
  ['Chlamydophila psittaci', 'the isolate'],
  ['Chlamydia', 'the intracellular organism'],
  ['Neisseria', 'a Gram-negative diplococcus'],
  // organism-derived adjectives, plurals and eponymous tests: these hint as hard as the
  // binomial, and the audit's stem check treats them as leaks. Longest forms first.
  ['aerobic actinomycetes', 'aerobic filamentous bacteria'],
  ['actinomycetes', 'filamentous bacteria'],
  ['non-treponemal', 'non-specific'],
  ['treponemal test', 'specific confirmatory test'],
  ['treponemal', 'specific'],
  ['non-gonococcal', 'non-specific'],
  ['gonococcal', 'the diplococcus'],
  ['lepromin test', 'the skin test'],
  ['lepromin', 'the skin test'],
  ['lepra cells', 'foamy histiocytes'],
  ['lepromatous', 'the multibacillary form'],
  ['tuberculoid', 'the paucibacillary form'],
  ['leprosy', 'this chronic nerve and skin infection'],
  ['mycobacterial', 'acid-fast'],
  ['Mycobacterium', 'the isolate'],
  ['staphylococci', 'Gram-positive cocci'],
  ['staphylococcal', 'Gram-positive coccus'],
  ['streptococci', 'Gram-positive cocci'],
  ['streptococcal', 'Gram-positive coccus'],
  ['pneumococci', 'encapsulated Gram-positive cocci'],
  ['meningococci', 'Gram-negative diplococci'],
  ['gonococci', 'Gram-negative diplococci'],
  ['anti-pseudomonal', 'broad-spectrum anti-Gram-negative'],
  ['pseudomonal', 'resistant Gram-negative'],
  ['Brucellosis', 'this zoonosis'],
  ['Leptospirosis', 'this spirochetal zoonosis'],
  ['leptospirosis', 'this spirochetal zoonosis'],
  ['rickettsial', 'vector-borne'],
  ['M. avium complex', 'the isolate'],
  // generic shorthand that would still name the agent
  ['pertussis', 'this infection'],
  ['Rickettsia rickettsii', 'the isolate'],
  ['Rickettsia', 'the isolate'],
  ['Coxiella burnetii', 'the isolate'],
  ['Treponema pallidum', 'the isolate'],
  ['T. pallidum', 'the isolate'],
  ['Leptospira interrogans', 'the isolate'],
  ['Leptospira', 'the isolate'],
  ['Actinomyces israelii', 'the isolate'],
  ['Actinomyces', 'the anaerobic filament'],
  ['Nocardia asteroides', 'the isolate'],
  ['Nocardia', 'the aerobic filament'],
  ['lepromatous leprosy', 'this chronic nerve and skin infection'],
  ['leprosy', 'this chronic nerve and skin infection'],
  ['psittacosis', 'this zoonosis'],
  ['actinomycosis', 'this chronic anaerobic infection'],
  ['nocardiosis', 'this disseminated infection'],
  ['Q fever', 'this infection'],
  ['Weil disease', 'severe disease'],
  ['syphilis', 'this spirochetal infection'],
  ['gonorrhoea', 'the co-infecting diplococcus'],
]

function scrub(text) {
  // Case-insensitive on purpose: the same agent is written both capitalised and lowercase.
  if (!text) return text
  let out = String(text)
  for (const [from, to] of LEAK_WORDS) {
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const edge = /^[A-Za-z.]/.test(from) ? '\\b' : ''
    out = out.replace(new RegExp(`${edge}${escaped}\\b`, 'gi'), to)
  }
  // Tidy phrasings the substitutions can produce: wrong indefinite article, doubled words.
  out = out.replace(/\ba (acid-fast|anaerobic|aerobic|obligate|intracellular|encapsulated|unusual|isolate)\b/g, 'an $1')
  out = out.replace(/\b(the|a|an)\s+\1\b/gi, '$1')
  // Tidy the two phrasings the substitutions can produce.
  out = out.replace(/The isolate identification:/g, 'Identification of the isolate:')
  // A scrubbed phrase can land at the start of a sentence; restore sentence case.
  return out.replace(
    /(^|[.!?]\s+)(the isolate|the organism|the anaerobic filament|the aerobic filament|the intracellular organism|the non-fermenting rod|the co-infecting diplococcus|this infection|this zoonosis|this disseminated infection|this chronic anaerobic infection|this chronic nerve and skin infection|this spirochetal infection)/g,
    (m, lead, phrase) => lead + phrase[0].toUpperCase() + phrase.slice(1),
  )
}

// The URL slug is learner-visible (/case/<id>), so it must not name the organism either:
// the authored ids read like `q07-klebsiella-hospital-pneumonia`, which gives the answer away
// before the first decision. Every case gets a neutral id and the authored id is kept as
// `sourceId` for traceability back to the PDF.
const slug = n => `quantaray-${String(n).padStart(2, '0')}`

// `opts.reveal` assembles the authored, unscrubbed text. Only the reviewer/answer-key audit
// route (/audit) uses it; every learner route calls assemble(spec) and keeps the scrubbing.
export function assemble(spec, opts = {}) {
  const reveal = opts.reveal === true
  const v = spec.v
  const bands = derive(v)
  // Stabilize into the patient's own age band: a 3-year-old settled at HR 78 / RR 15 was being
  // labelled BRADYCARDIA and BRADYPNOEA on the "Patient Stabilized" screen.
  const ageYears = Number(spec.presentation && spec.presentation.ageYears)
  if (Number.isFinite(ageYears) && ageYears >= 0) {
    const band = ageBand(ageYears)
    if (!inside(bands.recovered.hr, band.hr)) bands.recovered.hr = midpoint(band.hr)
    if (!inside(bands.recovered.rr, band.rr)) bands.recovered.rr = midpoint(band.rr)
  }
  return {
    id: slug(spec.n),
    sourceId: spec.id,
    presentation: spec.presentation,
    // Acute, toxin-mediated, airway and sepsis scenarios crash on a wrong call; chronic ones cost a heart only.
    deterioratesOnError: spec.deterioratesOnError !== false,
    sectionId: 'quantaray-bacteriology',
    section: 'Quantaray Clinical Decision Trees',
    contentStatus: 'book',
    title: spec.title,
    organism: spec.organism,
    family: spec.family,
    hiddenOrganism: true,
    vignette: spec.vignette,
    // The locator names the phases of the printed tree, so it is scrubbed like the rest of the
    // pre-close copy (it stays on the case object and therefore on the roster payload).
    source: `${QUANTARAY_SOURCE}, scenario ${spec.n}. ${scrub(spec.locator || '')}`.trim(),
    vitalsInitial: { hr: v.hr, bpSys: v.bpSys, bpDia: v.bpDia, rr: v.rr, temp: v.temp, spo2: v.spo2 },
    vitalsRecovered: spec.vRecovered || bands.recovered,
    vitalsCritical: spec.vCritical || bands.critical,
    stages: spec.st.map((s, i) => {
      // Stages 0 and 1 (assessment, investigations) must not name the answer, so their
      // prompt, correct option and teaching line run through the scrubber. Wrong-answer
      // feedback is left alone: it teaches look-alike organisms, not this case's agent.
      const hide = !reveal && i < 2
      return {
        id: ['assessment', 'investigations', 'diagnosis', 'treatment'][i],
        hotspot: HOTSPOTS[i],
        prompt: hide ? scrub(s.q) : s.q,
        options: [
          { id: 'a', text: hide ? scrub(s.c[0]) : s.c[0], correct: true, feedback: hide ? scrub(s.c[1]) : s.c[1] },
          { id: 'b', text: s.w[0][0], feedback: s.w[0][1] },
          { id: 'c', text: s.w[1][0], feedback: s.w[1][1] },
        ],
        explain: hide ? scrub(s.ex) : s.ex,
      }
    }),
    pearls: spec.pearls,
    outcome: spec.outcome,
    outcomeLost: spec.outcomeLost,
  }
}

