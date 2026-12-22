// EHEC (STEC O157:H7) case, ported to the causal engine schema.
//
// Ported from the Stage 1 case `ehec-hus` in lib/cases.js (same vignette, same four teaching
// beats, same source locators) and re-expressed as phases + claims + events so every clinical
// statement carries its own provenance.
//
// Review notes carried in the data itself:
//  - the HUS risk percentage is NOT used as a teaching number here; it stays in a contested,
//    reviewRequired claim because the figure in the draft is uncited;
//  - the antibiotic/HUS association is contested in direction and magnitude and is flagged;
//  - no dose, fluid volume or rate is authored anywhere in this file. The treatment copy says
//    so explicitly instead of inventing one.
import type { CaseDocument } from '../types.js'

export const ehecCase: CaseDocument = {
  schemaVersion: 1,
  id: 'ehec-hus',
  title: 'Bloody Diarrhoea After a Barbecue',
  organism: 'Enterohemorrhagic Escherichia coli (EHEC) O157:H7',
  sectionId: 'bacteriology-2',
  contentStatus: 'book',
  vignette:
    'A 4-year-old boy develops crampy abdominal pain and watery diarrhoea 3 days after eating undercooked ground beef at a family barbecue. Over 48 hours the stools become grossly bloody. He has no high fever, is drinking poorly, and his mother notes he has passed little urine today.',
  sourceRefs: [
    'Infection and Immunity (S5) Theoretical - Section 1: Bacteriology, printed pp. 56-60 (E. coli characters, diarrhoeagenic groups incl. EHEC, lab diagnosis)',
    'Same textbook, Table 1.6 (EHEC O157:H7, verotoxin, HUS)',
    'Management framing aligned with CDC STEC guidance as summarised in the Stage 1 case; guideline text not redistributed',
  ],
  patient: {
    name: 'Youssef H.', // synthetic: assembled for the chart header, not a real patient record
    ageYears: 4,
    sex: 'male',
    weightKg: 16,
    allergies: 'None known',
  },

  initialState: {
    vitals: { hr: 128, bpSys: 95, bpDia: 60, rr: 24, temp: 37.4, spo2: 99 },
    labs: { creatinine: 0.5, platelets: 260, hemoglobin: 12.4 },
    flags: { dehydration: true, bloodyDiarrhoea: true, afebrile: true },
  },

  claims: [
    {
      id: 'c-ehec-classic',
      text: 'Bloody diarrhoea with little or no fever, starting 3-4 days after a high-risk food such as undercooked ground beef, is the classic STEC syndrome; invasive dysentery usually brings high fever and toxicity.',
      type: 'interpretation',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        {
          id: 'src-book-56-60',
          kind: 'textbook',
          ref: 'printed pp. 56-60',
          note: 'E. coli characters and the diarrhoeagenic groups, including EHEC clinical picture',
        },
      ],
    },
    {
      id: 'c-ehec-sorbitol',
      text: 'O157:H7 does not ferment sorbitol, so it forms pale colonies on sorbitol-MacConkey agar; a Shiga toxin (stx) assay also detects non-O157 STEC.',
      type: 'interpretation',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        { id: 'src-book-60', kind: 'textbook', ref: 'printed p. 60', note: 'laboratory diagnosis of E. coli diarrhoea' },
        {
          id: 'src-cdc-stec',
          kind: 'guideline',
          ref: 'CDC STEC diagnostic guidance (summary, Stx assay plus O157 culture)',
          note: 'guideline summary carried over from the Stage 1 case, not quoted verbatim',
        },
      ],
    },
    {
      id: 'c-ehec-toxin-mech',
      text: 'EHEC is non-invasive; its Shiga toxin (verotoxin) inhibits protein synthesis in endothelial cells and injures renal microvasculature, which is the mechanism behind HUS.',
      type: 'mechanism',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        { id: 'src-book-table16', kind: 'textbook', ref: 'Table 1.6', note: 'verotoxin and HUS' },
        { id: 'src-book-56-60b', kind: 'textbook', ref: 'printed pp. 56-60', note: 'EHEC virulence and complications' },
      ],
    },
    {
      id: 'c-ehec-hus-triad',
      text: 'HUS is recognised by the triad of hemolytic anemia, thrombocytopenia and acute kidney injury, so it is found through clinical assessment plus CBC, blood film, platelets and creatinine - not by a visible sign on the patient.',
      type: 'interpretation',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        { id: 'src-book-table16b', kind: 'textbook', ref: 'Table 1.6', note: 'HUS as the systemic complication of EHEC' },
      ],
    },
    {
      id: 'c-ehec-hus-incidence',
      text: 'A single published series quotes roughly 12.9% progression from childhood O157 infection to HUS. The figure is carried over from the Stage 1 draft without a verified citation, so it is not shown as teaching copy until a clinician confirms the source.',
      type: 'risk',
      confidence: 'contested',
      reviewRequired: true,
      numericRiskPercent: 12.9,
      provenance: [
        {
          id: 'src-authored-draft',
          kind: 'authored',
          ref: 'Stage 1 case draft (lib/cases.js, ehec-hus, option feedback)',
          note: 'no citation attached in the draft; the number is unverified and must not be presented as established',
        },
      ],
    },
    {
      id: 'c-ehec-antibiotics',
      text: 'In a syndrome suggesting STEC, antimicrobials may increase the risk of hemolytic uremic syndrome, so current guidance avoids them. This is a risk association, not a certainty of harm, and the evidence is debated in direction and size across studies.',
      type: 'risk',
      confidence: 'contested',
      reviewRequired: true,
      provenance: [
        {
          id: 'src-cdc-stec-b',
          kind: 'guideline',
          ref: 'CDC STEC guidance summary (avoid antimicrobials in suspected STEC)',
          note: 'association only; observational evidence, not a trial result',
        },
        {
          id: 'src-authored-contested',
          kind: 'authored',
          ref: 'Stage 1 case copy, treatment option B',
          note: 'wording already flags uncertainty; still needs clinical sign-off',
        },
      ],
    },
    {
      id: 'c-ehec-antimotility',
      text: 'Antimotility agents should be avoided in bloody diarrhoea and suspected STEC: they may raise the risk of complications including toxic megacolon and HUS.',
      type: 'risk',
      confidence: 'contested',
      reviewRequired: true,
      provenance: [
        {
          id: 'src-cdc-stec-c',
          kind: 'guideline',
          ref: 'CDC STEC guidance summary (avoid antimotility agents)',
          note: 'guideline position; supporting data observational',
        },
      ],
    },
    {
      id: 'c-ehec-fluids',
      text: 'Supportive care is the treatment: prompt isotonic IV rehydration with frequent reassessment of urine output, CBC and creatinine, adjusting fluids to what those show. Evidence in children with O157 infection suggests early IV fluids within the first 4 days of diarrhoea may reduce the risk of renal failure - a risk reduction, not a guarantee.',
      type: 'recommendation',
      confidence: 'established',
      reviewRequired: true,
      provenance: [
        {
          id: 'src-cdc-stec-d',
          kind: 'guideline',
          ref: 'CDC STEC guidance summary (supportive care, early volume expansion, monitoring)',
          note: 'recommendation is guideline-level; the "first 4 days" framing comes from observational pediatric data',
        },
        { id: 'src-book-56-60c', kind: 'textbook', ref: 'printed pp. 56-60', note: 'EHEC disease and its complications' },
      ],
    },
    {
      id: 'c-ehec-no-dose',
      text: 'No fluid volume, rate or drug dose is authored in this case. Fluid plans are individualized and institution-specific, so the scenario deliberately prescribes none.',
      type: 'dose',
      confidence: 'established',
      reviewRequired: false,
      provenance: [
        {
          id: 'src-authored-nodose',
          kind: 'authored',
          ref: 'Stage 2 authoring decision',
          note: 'deliberate omission to avoid publishing an unverified dose',
        },
      ],
    },
    {
      id: 'c-ehec-monitoring',
      text: 'After the acute decision, the next step is repeated clinical and laboratory reassessment over the following week: urine output, hemoglobin and blood film, platelets, creatinine and electrolytes, with fluids adjusted to those results.',
      type: 'recommendation',
      confidence: 'established',
      reviewRequired: true,
      provenance: [
        {
          id: 'src-book-table16c',
          kind: 'textbook',
          ref: 'Table 1.6',
          note: 'HUS surveillance after EHEC',
        },
      ],
    },
  ],

  phases: [
    {
      id: 'assessment',
      kind: 'action',
      prompt:
        'Bloody diarrhoea in a child points to several causes. Which feature here most specifically raises suspicion of Shiga toxin-producing E. coli (STEC/EHEC) rather than invasive dysentery?',
      chartPrompt:
        'Bloody diarrhoea in a child points to several causes. Which feature here most specifically narrows this toward a toxin-mediated colitis rather than an invasive dysentery?',
      options: [
        {
          id: 'a',
          label:
            'Grossly bloody diarrhoea with cramping but little or no fever, starting 3-4 days after a high-risk food (undercooked ground beef).',
          preferred: true,
          effects: [{ kind: 'flag', name: 'stecSuspected', value: true }],
          claimIds: ['c-ehec-classic'],
          feedback:
            'This is the classic STEC syndrome: bloody diarrhoea that typically spares fever, after a 3-4 day incubation. Shigella and other invasive causes usually bring high fever and toxicity.',
          reviewRequired: false,
        },
        {
          id: 'b',
          label: 'The presence of abdominal cramping.',
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-classic'],
          feedback:
            'Cramping is common to nearly all infectious diarrhoeas and does not separate STEC from other causes.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: "The child's age alone.",
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-hus-incidence'],
          feedback:
            'Children under 5 do carry the highest STEC incidence and the highest risk of progression to HUS, but it is the afebrile bloody picture plus the exposure that raises the suspicion. Any progression figure is shown only with its source and a clinical review flag.',
          reviewRequired: true,
        },
      ],
    },
    {
      id: 'investigations',
      kind: 'action',
      prompt: 'Which laboratory workup both confirms STEC and watches for its most dangerous complication?',
      chartPrompt: 'Which laboratory workup both confirms the organism and watches for its most dangerous complication?',
      options: [
        {
          id: 'a',
          label:
            'Stool culture on sorbitol-MacConkey agar plus a Shiga toxin (stx) assay, and baseline CBC with creatinine and electrolytes.',
          chartLabel:
            "Stool culture on selective agar plus a toxin-gene assay, and baseline CBC with creatinine and electrolytes.",
          preferred: true,
          effects: [
            { kind: 'flag', name: 'cultureSent', value: true },
            { kind: 'lab', key: 'creatinine', delta: 0.1 },
          ],
          claimIds: ['c-ehec-sorbitol', 'c-ehec-hus-triad'],
          feedback:
            'O157:H7 does not ferment sorbitol (pale colonies on sorbitol-MacConkey); toxin or stx-gene testing also catches non-O157 STEC. CBC and creatinine watch for HUS: hemolysis, falling platelets, kidney injury.',
          reviewRequired: false,
        },
        {
          id: 'b',
          label: 'Blood cultures, because this infection commonly invades the bloodstream.',
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-toxin-mech'],
          feedback: 'EHEC is non-invasive; bacteremia is rare. The organism and its toxin are found in stool.',
          reviewRequired: false,
        },
        {
          id: 'c',
          label: 'Stool ova and parasite examination.',
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-sorbitol'],
          feedback:
            'Parasites do not explain acute afebrile bloody diarrhoea after undercooked beef; the test that changes management is bacterial culture plus toxin detection.',
          reviewRequired: false,
        },
      ],
    },
    {
      id: 'predict-course',
      kind: 'prediction',
      prompt:
        'Before the stool results return: commit to what you expect for this child over the next week if he is managed correctly.',
      options: [
        {
          id: 'a',
          label: 'Most likely recovery over the following week with supportive care; HUS is a real but non-inevitable complication to watch for.',
          preferred: true,
          effects: [],
          claimIds: ['c-ehec-fluids', 'c-ehec-hus-triad'],
          feedback:
            'This is the authored expectation: with good supportive care most patients, especially children, recover completely, while the platelet count and creatinine still have to be watched because HUS is possible and not predictable from the bedside alone.',
          reviewRequired: true,
        },
        {
          id: 'b',
          label: 'Progression to HUS is the expected course in every child with EHEC.',
          chartLabel: 'Progression to HUS is the expected course in every child with this infection.',
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-hus-incidence'],
          feedback:
            'HUS is the feared complication, not the expected outcome. Presenting progression as inevitable overstates the evidence and would also push the learner toward over-treatment.',
          reviewRequired: true,
        },
        {
          id: 'c',
          label: 'Rapid progression to septic shock from bloodstream invasion.',
          preferred: false,
          effects: [],
          claimIds: ['c-ehec-toxin-mech'],
          feedback: 'EHEC is non-invasive and bacteremia is rare; the danger here is toxin-mediated HUS, not sepsis.',
          reviewRequired: false,
        },
      ],
    },
    {
      id: 'treatment',
      kind: 'action',
      prompt: 'The key management decision. Which approach is correct for suspected or confirmed STEC infection?',
      chartPrompt: 'The key management decision. Which approach is correct for this suspected infection?',
      options: [
        {
          id: 'a',
          label:
            'Prompt isotonic IV rehydration, then frequent clinical reassessment with urine output, CBC and creatinine monitored and fluids adjusted accordingly; avoid antibiotics and antimotility drugs.',
          preferred: true,
          effects: [
            { kind: 'vital', key: 'hr', delta: -22 },
            { kind: 'vital', key: 'rr', delta: -4 },
            { kind: 'vital', key: 'bpSys', delta: 6 },
            { kind: 'vital', key: 'bpDia', delta: 5 },
            { kind: 'lab', key: 'creatinine', delta: -0.1 },
            { kind: 'flag', name: 'ivFluidsStarted', value: true },
            { kind: 'flag', name: 'antibioticsWithheld', value: true },
          ],
          claimIds: ['c-ehec-fluids', 'c-ehec-no-dose'],
          feedback:
            'Supportive care is the treatment. Evidence in children with O157 infection suggests early IV fluids within the first 4 days of diarrhoea may decrease the risk of renal failure - a risk reduction, not a guarantee. Fluid plans are individualized, and this scenario deliberately prescribes no doses.',
          reviewRequired: true,
        },
        {
          id: 'b',
          label:
            'Start antibiotics (e.g. a beta-lactam or ciprofloxacin) to shorten the illness and prevent complications.',
          preferred: false,
          effects: [
            { kind: 'lab', key: 'platelets', delta: -25 },
            { kind: 'lab', key: 'creatinine', delta: 0.2 },
            { kind: 'flag', name: 'antibioticsGiven', value: true },
          ],
          claimIds: ['c-ehec-antibiotics'],
          feedback:
            'In a syndrome suggesting STEC, antimicrobials - beta-lactams in particular - may INCREASE the risk of hemolytic uremic syndrome, so current guidance avoids them. This raises risk; it does not make HUS certain, and that uncertainty is exactly why prevention-minded hydration and monitoring matter. The lab movement shown here is illustrative, not a prediction.',
          reviewRequired: true,
        },
        {
          id: 'c',
          label: 'Give loperamide to stop the bloody diarrhoea.',
          preferred: false,
          effects: [
            { kind: 'lab', key: 'platelets', delta: -15 },
            { kind: 'vital', key: 'rr', delta: 2 },
            { kind: 'flag', name: 'antimotilityGiven', value: true },
          ],
          claimIds: ['c-ehec-antimotility'],
          feedback:
            'Antimotility agents should be avoided in bloody diarrhoea and suspected STEC: they may increase the risk of complications including toxic megacolon, HUS and neurologic complications. Again a raised risk, not a certainty. The lab movement shown is illustrative.',
          reviewRequired: true,
        },
      ],
    },
    {
      id: 'monitoring',
      kind: 'monitoring',
      prompt: 'He is rehydrated and passing urine again. What is the next step?',
      options: [
        {
          id: 'a',
          label:
            'Reassess clinically and repeat CBC, blood film, platelets, creatinine and electrolytes over the following week, adjusting fluids to the results.',
          preferred: true,
          effects: [
            { kind: 'vital', key: 'hr', delta: -2 },
            { kind: 'flag', name: 'monitoringPlanSet', value: true },
          ],
          claimIds: ['c-ehec-monitoring', 'c-ehec-hus-triad'],
          feedback:
            'HUS evolves over days and is found in the labs, not at the bedside. Scheduled reassessment is what catches a falling platelet count or a rising creatinine early.',
          reviewRequired: true,
        },
        {
          id: 'b',
          label: 'Discharge now with oral antibiotics and review only if he worsens.',
          preferred: false,
          effects: [
            { kind: 'lab', key: 'platelets', delta: -10 },
            { kind: 'flag', name: 'dischargedEarly', value: true },
          ],
          claimIds: ['c-ehec-antibiotics'],
          feedback:
            'This combines the two things guidance advises against here: antibiotics in suspected STEC, and no structured monitoring for the HUS triad during the week it would appear.',
          reviewRequired: true,
        },
        {
          id: 'c',
          label: 'Repeat the stool culture only, and act on it if O157 is confirmed.',
          chartLabel: 'Repeat the stool culture only, and act on it if the toxin-producing pathogen is confirmed.',
          preferred: false,
          effects: [{ kind: 'flag', name: 'cultureOnlyFollowUp', value: true }],
          claimIds: ['c-ehec-sorbitol'],
          feedback:
            'Confirming the organism does not tell you whether HUS is developing. The monitoring that changes management is clinical plus hematologic and renal.',
          reviewRequired: false,
        },
      ],
    },
  ],

  events: [
    {
      id: 'ev-day2-labs',
      effectiveTick: 3,
      label:
        'Day 2 labs return: creatinine and platelet count (illustrative band, drawn from the seeded generator, not a prediction)',
      stochastic: { key: 'creatinine', min: 0, max: 0.2, illustrative: true },
      claimIds: ['c-ehec-hus-triad'],
    },
    {
      id: 'ev-day4-reassessment',
      effectiveTick: 5,
      label: 'Day 4 clinical reassessment: urine output and hydration status reviewed',
      effects: [{ kind: 'vital', key: 'rr', delta: -1 }],
      modifier: {
        id: 'mod-rehydration',
        label: 'Ongoing rehydration improves perfusion',
        appliesTo: 'vital',
        key: 'hr',
        multiplier: 0.9,
        durationTicks: 2,
        reviewRequired: true,
        provenance: [
          {
            id: 'src-cdc-stec-e',
            kind: 'guideline',
            ref: 'CDC STEC guidance summary (volume expansion)',
            note: 'modifier magnitude is authored for teaching, not a measured effect size',
          },
        ],
      },
      claimIds: ['c-ehec-fluids'],
    },
  ],

  preferredPath: {
    optionIds: ['a', 'a', 'a', 'a', 'a'],
    summary:
      'Recognise the afebrile bloody-diarrhoea syndrome, send sorbitol-MacConkey culture plus Shiga toxin assay with baseline CBC and creatinine, predict a likely recovery that still needs HUS surveillance, treat with prompt isotonic fluids and no antibiotics or antimotility agent, then reassess clinically and in the labs over the following week.',
  },

  outcomeBands: [
    {
      id: 'recovery',
      label: 'Recovery with supportive care, HUS watched for',
      narrative:
        'With prompt hydration and close monitoring of his platelet count and kidney function, he recovers over the following week without developing HUS. That is the likely course with good supportive care, especially in children, though not a certainty for every patient.',
    },
    {
      id: 'alternative',
      label: 'Complication risk increased by the chosen management',
      narrative:
        'The management chosen adds risk rather than removing it: antibiotics or an antimotility agent in suspected STEC may increase the chance of HUS, and a patient sent home without laboratory follow-up loses the week in which the triad would have been caught. Risk is raised, not destiny - he may still recover, and monitoring matters more now, not less.',
    },
  ],
  expectedOutcomeBandId: 'recovery',

  unmodelled: [
    'Vitals and labs are a teaching surface, not a validated physiological model; the numbers move on authored deltas.',
    'No fluid volume, rate or drug dose is modelled or recommended, by design.',
    'The probability of HUS for this child is not modelled. The stochastic event draws an illustrative lab drift from the seed and is labelled illustrative wherever it appears.',
    'Stool culture timing, public-health reporting and outbreak investigation are out of scope for this slice.',
  ],
}

