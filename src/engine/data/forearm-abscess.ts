// Forearm abscess (S. aureus / MRSA) case: the second case on the new schema, used to prove the
// document shape generalises beyond EHEC - a localized, non-time-critical infection with a
// different phase mix (no stochastic event, a prediction before treatment, a contested
// antimicrobial choice).
//
// Ported from the Stage 1 case `staph-aureus-abscess` in lib/cases.js.
import type { CaseDocument } from '../types.js'

export const forearmAbscessCase: CaseDocument = {
  schemaVersion: 1,
  id: 'staph-aureus-abscess',
  title: 'Fever After a Skin Abscess',
  organism: 'Staphylococcus aureus',
  sectionId: 'bacteriology-1',
  contentStatus: 'book',
  vignette:
    'A 24-year-old man presents with a painful, red, fluctuant swelling on his forearm that has grown over 4 days, now with fever and chills. He is a known carrier with nasal colonization and had a similar abscess last year treated at another hospital with antibiotics that "did not fully work".',
  sourceRefs: [
    'Infection and Immunity (S5) Theoretical - Section 1: Bacteriology, printed pp. 3-6 (S. aureus diseases, diagnosis, MRSA)',
  ],
  patient: {
    name: 'Karim A.', // synthetic chart header for the case, not a real patient record
    ageYears: 24,
    sex: 'male',
    weightKg: 78,
    allergies: 'None known',
  },

  initialState: {
    vitals: { hr: 108, bpSys: 112, bpDia: 72, rr: 19, temp: 38.9, spo2: 98 },
    labs: { creatinine: 0.9, platelets: 240, hemoglobin: 13.8 },
    flags: { fluctuantLesion: true, febrile: true },
  },

  claims: [
    {
      id: 'c-sa-drainage',
      text: 'Any pus collection, such as an abscess, has to be surgically evacuated, and pus is the right specimen for culture.',
      type: 'recommendation',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        { id: 'src-sa-3-5', kind: 'textbook', ref: 'printed pp. 3-5', note: 'S. aureus pyogenic disease and its management' },
      ],
    },
    {
      id: 'c-sa-catalase',
      text: 'Clusters of Gram-positive cocci with a positive catalase test separate staphylococci from streptococci (catalase-negative); coagulase positivity identifies S. aureus.',
      type: 'interpretation',
      confidence: 'established',
      reviewRequired: false,
      provenance: [{ id: 'src-sa-5', kind: 'textbook', ref: 'printed p. 5', note: 'laboratory identification of staphylococci' }],
    },
    {
      id: 'c-sa-meca',
      text: 'mecA encodes an altered penicillin-binding protein and confers resistance to all beta-lactam antimicrobials: that pattern is MRSA.',
      type: 'mechanism',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        { id: 'src-sa-6', kind: 'textbook', ref: 'printed p. 6', note: 'penicillinase vs MRSA vs VRSA resistance patterns' },
      ],
    },
    {
      id: 'c-sa-vancomycin',
      text: 'The textbook names vancomycin as the drug of choice for MRSA. Current local protocols, susceptibility reports and stewardship policy may differ, and the choice must follow the susceptibility report.',
      type: 'recommendation',
      confidence: 'contested',
      reviewRequired: true,
      provenance: [
        { id: 'src-sa-6b', kind: 'textbook', ref: 'printed p. 6', note: 'vancomycin named as drug of choice for MRSA' },
        {
          id: 'src-sa-authored',
          kind: 'authored',
          ref: 'Stage 2 authoring note',
          note: 'textbook-level recommendation only; local formulary and stewardship not verified',
        },
      ],
    },
    {
      id: 'c-sa-beta-lactam',
      text: 'Amoxicillin is a beta-lactam, so mecA-mediated MRSA is resistant to it.',
      type: 'mechanism',
      confidence: 'established',
      reviewRequired: false,
      provenance: [{ id: 'src-sa-6c', kind: 'textbook', ref: 'printed p. 6', note: 'mecA resistance across all beta-lactams' }],
    },
    {
      id: 'c-sa-mupirocin',
      text: 'Topical mupirocin is used to decolonize nasal carriers, not to treat an established abscess with systemic signs.',
      type: 'recommendation',
      confidence: 'textbook-only',
      reviewRequired: true,
      provenance: [
        { id: 'src-sa-6d', kind: 'textbook', ref: 'printed p. 6', note: 'carrier decolonization and hospital prevention' },
      ],
    },
    {
      id: 'c-sa-no-dose',
      text: 'No antimicrobial dose is authored in this case; dosing follows the susceptibility report and local protocol.',
      type: 'dose',
      confidence: 'established',
      reviewRequired: false,
      provenance: [{ id: 'src-sa-authored-2', kind: 'authored', ref: 'Stage 2 authoring decision', note: 'deliberate omission' }],
    },
  ],

  phases: [
    {
      id: 'assessment',
      kind: 'action',
      prompt:
        'The patient points to a fluctuant, pus-filled swelling on the forearm. What is the key first step in managing this abscess?',
      options: [
        {
          id: 'a',
          label:
            'Assess the lesion and plan surgical evacuation (drainage) of the pus collection, sending pus for culture.',
          preferred: true,
          effects: [
            { kind: 'flag', name: 'drainagePlanned', value: true },
            { kind: 'vital', key: 'temp', delta: -0.3 },
          ],
          claimIds: ['c-sa-drainage'],
          feedback:
            'Any pus collection, e.g. an abscess, has to be surgically evacuated - and pus is the right specimen for culture.',
          reviewRequired: false,
        },
        {
          id: 'b',
          label: 'Start oral antibiotics alone and review him in two weeks.',
          preferred: false,
          // No source control: the pus collection stays where it is, so the systemic inflammatory
          // response carries on instead of settling. Small, visible moves over the next hours
          // (fever up ~0.5 C, HR up ~14, RR up ~3, BP softens ~6/4 mmHg). Nothing here says the
          // agent is inactive: at this point the pus has not even been cultured, so the authored
          // message is the missing drainage, not antimicrobial failure.
          effects: [
            { kind: 'vital', key: 'temp', delta: 0.5 },
            { kind: 'vital', key: 'hr', delta: 14 },
            { kind: 'vital', key: 'rr', delta: 3 },
            { kind: 'vital', key: 'bpSys', delta: -6 },
            { kind: 'vital', key: 'bpDia', delta: -4 },
            { kind: 'vital', key: 'spo2', delta: -1 },
            { kind: 'flag', name: 'pusCollectionUndrained', value: true },
          ],
          claimIds: ['c-sa-drainage'],
          feedback:
            'The pus collection is still there, so nothing is being drained and the illness does not settle: over the next hours his temperature climbs instead of falling, he stays tachycardic and breathes faster, his blood pressure softens and the swelling becomes more tense and tender. This is the cost of missing source control, not proof that an antibiotic failed - the pus has not even been sent for culture yet.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: 'Apply ice and a tight bandage to limit the spread.',
          preferred: false,
          // Same error class as `b`: a dressing over a formed abscess is not source control, so the
          // collection persists. Deltas are deliberately a little smaller than `b`.
          effects: [
            { kind: 'vital', key: 'temp', delta: 0.4 },
            { kind: 'vital', key: 'hr', delta: 10 },
            { kind: 'vital', key: 'rr', delta: 2 },
            { kind: 'vital', key: 'bpSys', delta: -4 },
            { kind: 'vital', key: 'bpDia', delta: -3 },
            { kind: 'flag', name: 'pusCollectionUndrained', value: true },
          ],
          claimIds: ['c-sa-drainage'],
          feedback:
            'Compression does not treat a pus collection; it delays definitive management, and the fever and tachycardia carry on while the swelling stays tense.',
          reviewRequired: false,
        },
      ],
    },
    {
      id: 'investigations',
      kind: 'action',
      prompt: 'Pus is sent to the lab. Which finding set identifies S. aureus and distinguishes it from streptococci?',
      chartPrompt:
        "Pus is sent to the lab. Which finding set identifies this Gram-positive coccus and distinguishes it from streptococci?",
      options: [
        {
          id: 'a',
          label: 'Gram-positive cocci in clusters between pus cells, catalase-positive, coagulase-positive.',
          preferred: true,
          effects: [{ kind: 'flag', name: 'organismIdentified', value: true }],
          claimIds: ['c-sa-catalase'],
          feedback:
            'Clusters of Gram-positive cocci plus a positive catalase test separate staphylococci from streptococci (catalase-negative); coagulase positivity identifies S. aureus.',
          reviewRequired: false,
        },
        {
          id: 'b',
          label: 'Gram-positive cocci in chains, catalase-negative, bacitracin-sensitive.',
          preferred: false,
          effects: [],
          claimIds: ['c-sa-catalase'],
          feedback:
            'Chains with negative catalase and bacitracin sensitivity describe Streptococcus pyogenes, not staphylococci.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: 'Gram-negative diplococci inside pus cells, oxidase-positive.',
          preferred: false,
          effects: [],
          claimIds: ['c-sa-catalase'],
          feedback: 'That describes Neisseria. The smear here shows Gram-positive cocci.',
          reviewRequired: false,
        },
      ],
    },
    {
      id: 'predict-course',
      kind: 'prediction',
      prompt:
        'Culture grows S. aureus and susceptibility shows resistance to all beta-lactams via mecA. Before you write the plan: what do you expect?',
      chartPrompt:
        "Culture grows a Gram-positive coccus and susceptibility shows resistance to all beta-lactams via mecA. Before you write the plan: what do you expect?",
      options: [
        {
          id: 'a',
          label:
            'Drainage plus an agent active against MRSA, guided by the susceptibility report, should control the infection; the choice of agent follows local protocol.',
          chartLabel:
            "Drainage plus an agent active against this resistant isolate, guided by the susceptibility report; the choice of agent follows local protocol.",
          preferred: true,
          effects: [],
          claimIds: ['c-sa-vancomycin', 'c-sa-drainage'],
          feedback:
            'That is the authored expectation. The drug named in the textbook is vancomycin, but the specific agent and dose are a local-protocol and susceptibility decision, so the case does not present one choice as settled.',
          reviewRequired: true,
        },
        {
          id: 'b',
          label: 'Any beta-lactam will work once the pus is drained.',
          preferred: false,
          effects: [],
          claimIds: ['c-sa-beta-lactam'],
          feedback: 'mecA-mediated resistance covers the whole beta-lactam class; drainage alone does not change that.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: 'Topical decolonization alone will treat the abscess.',
          preferred: false,
          effects: [],
          claimIds: ['c-sa-mupirocin'],
          feedback: 'Mupirocin treats nasal carriage; it does not treat an established abscess with systemic signs.',
          reviewRequired: true,
        },
      ],
    },
    {
      id: 'treatment',
      kind: 'action',
      prompt: 'What is the definitive treatment plan for this MRSA abscess with systemic signs?',
      chartPrompt:
        "What is the definitive treatment plan for this abscess with systemic signs?",
      options: [
        {
          id: 'a',
          label: 'Surgical drainage plus an anti-MRSA agent guided by the susceptibility report (the textbook names vancomycin; local protocol decides the agent).',
          chartLabel:
            'Surgical drainage plus an agent active against the resistant isolate, guided by the susceptibility report (local protocol decides the drug).',
          preferred: true,
          effects: [
            { kind: 'vital', key: 'temp', delta: -1.6 },
            { kind: 'vital', key: 'hr', delta: -30 },
            { kind: 'vital', key: 'rr', delta: -4 },
            { kind: 'flag', name: 'definitiveTreatment', value: true },
          ],
          claimIds: ['c-sa-vancomycin', 'c-sa-no-dose'],
          feedback:
            'The pus is evacuated and an agent active against MRSA - named by the textbook as vancomycin (p. 6) - controls the infection. Local protocols may differ, and no dose is authored here.',
          reviewRequired: true,
        },
        {
          id: 'b',
          label: 'High-dose oral amoxicillin for 5 days.',
          preferred: false,
          effects: [{ kind: 'vital', key: 'temp', delta: 0.2 }],
          claimIds: ['c-sa-beta-lactam'],
          feedback: 'Amoxicillin is a beta-lactam; mecA-mediated MRSA is resistant to the whole class.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: 'Topical mupirocin to the abscess alone.',
          preferred: false,
          effects: [],
          claimIds: ['c-sa-mupirocin'],
          feedback:
            'Mupirocin ointment is used to decolonize nasal carriers, not to treat an established abscess with fever.',
          reviewRequired: true,
        },
      ],
    },
  ],

  events: [],

  preferredPath: {
    optionIds: ['a', 'a', 'a', 'a'],
    summary:
      'Recognise the pus collection and drain it, identify the organism from pus by Gram stain, catalase and coagulase, predict that an anti-MRSA agent plus drainage is what works, then treat with drainage plus a susceptibility-guided anti-MRSA agent without inventing a dose.',
  },

  outcomeBands: [
    {
      id: 'recovery',
      label: 'Source control and targeted therapy',
      narrative:
        'After drainage and targeted antibiotics, the fever settles over the following days and the wound granulates. He is educated about nasal carriage and hygiene to prevent recurrence.',
    },
    {
      id: 'alternative',
      label: 'Source not controlled',
      narrative:
        'The undrained abscess seeded the bloodstream. He progressed to invasive staphylococcal sepsis requiring ICU care.',
    },
  ],
  expectedOutcomeBandId: 'recovery',

  unmodelled: [
    'Vitals move on authored deltas; this is not a physiological model and the case is not time-critical.',
    'No antimicrobial dose or duration is authored; those follow the susceptibility report and local protocol.',
    'Imaging of the collection and operative technique are out of scope for this slice.',
  ],
}

