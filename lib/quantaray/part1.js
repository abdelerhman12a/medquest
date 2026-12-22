// Quantaray general bacteriology scenarios 1-5, authored as playable decision trees.
import { assemble } from './assemble.js'

const specs = [
  {
    n: 1,
    id: 'q01-febrile-uti-rigors',
    title: 'Fever, Rigors and a Tender Flank',
    organism: 'Uropathogenic Escherichia coli (acute pyelonephritis)',
    family: 'Enterobacteriaceae',
    locator: 'Phase 1 presentation: 22-year-old woman, dysuria, frequency, 39.2 °C, rigors, right CVA tenderness.',
    vignette:
      'A 22-year-old sexually active woman attends with severe burning on urination, frequency, lower abdominal pain, high fever with shaking chills, and severe tenderness over the right costovertebral angle.',
    v: { hr: 122, bpSys: 100, bpDia: 62, rr: 24, temp: 39.2, spo2: 96 },
    presentation: {
      build: 'adult', ageYears: 22, skin: 'flushed',
      signs: [], posture: 'guarding-right-flank',
      inspection: ['Flushed, feverish face', 'Right hand held over the right flank'],
      focus: [0, 0.95, 0.2],
    },
    st: [
      {
        q: 'She is febrile with rigors and a tender right flank. What is the priority first move?',
        c: ['Assess and support ABCs, take blood and urine cultures, give IV fluids, then start empirical Gram-negative cover.',
          'Cultures, volume and prompt cover run together in febrile upper-tract infection with rigors; delay here risks Gram-negative bacteraemia.'],
        w: [
          ['Withhold antibiotics until the urine culture reports in 48 hours.', 'Waiting for culture leaves a parenchymal kidney infection untreated while bacteraemia develops.'],
          ['Start IV vancomycin monotherapy empirically.', 'Vancomycin has no useful activity against Gram-negative rods, which is what a urinary source implies.'],
        ],
        ex: 'Scenario 1 stays on the sepsis-first branch: cultures, fluids, then cover for a coliform. Vancomycin belongs to a Gram-positive branch, not this one.',
      },
      {
        q: 'Urine and blood are sent. Which result set fits this infection?',
        c: ['Pyuria with positive leukocyte esterase and nitrites; MacConkey agar grows bright pink lactose-fermenting colonies with an IMViC pattern of ++--.',
          'Nitrite positivity means a nitrate-reducing Gram-negative rod, and lactose fermentation with IMViC ++-- is the classic coliform profile.'],
        w: [
          ['Colourless non-lactose-fermenting colonies with a positive oxidase test.', 'Oxidase-positive non-fermenters are the Pseudomonas-type branch, not a lactose-fermenting coliform.'],
          ['Gram-positive cocci in clusters with a positive coagulase test.', 'Coagulase-positive Gram-positive cocci describe staphylococci; the urinary sediment here shows Gram-negative rods.'],
        ],
        ex: 'The diagnostic branch needs three facts together: pyuria with nitrites, lactose fermentation on MacConkey, and IMViC ++--.',
      },
      {
        q: 'Why did the rigors and flank pain appear after days of bladder symptoms?',
        c: ['Ascending infection along the ureters into the renal pelvis and parenchyma, with endotoxin release driving systemic inflammation.',
          'Adhesins that bind uroepithelial receptors let it climb from bladder to kidney; lipopolysaccharide then produces the rigors.'],
        w: [
          ['Haematogenous seeding of the kidney from a distant skin focus.', 'Haematogenous spread is the exception in urinary infection; ascent from the bladder is the usual route.'],
          ['A cytotoxin that causes secretory diarrhoea and secondary dehydration.', 'There is no diarrhoeal prodrome and the findings localise to the flank.'],
        ],
        ex: 'Adhesion, then ascent, then endotoxin: that sequence is the pathophysiology branch behind this scenario.',
      },
      {
        q: 'Susceptibility comes back. Which definitive plan matches it?',
        c: ['Targeted IV ciprofloxacin or ceftriaxone guided by the susceptibility report, after cultures were taken.',
          'Targeted therapy against the reported susceptibilities is the correct phase once the organism is known.'],
        w: [
          ['Continue IV vancomycin as monotherapy.', 'Vancomycin does not cover the Gram-negative rod causing this infection.'],
          ['Switch to oral ampicillin and discharge without review.', 'Ampicillin is unreliable against community coliforms, and an unwell patient with pyelonephritis needs review.'],
        ],
        ex: 'The organism is uropathogenic E. coli: P fimbriae and haemolysin drive pyelonephritis, and treatment follows susceptibility.',
      },
    ],
    pearls: [
      'Nitrite-positive urine plus lactose-fermenting colonies plus IMViC ++-- identifies E. coli.',
      'Febrile pyelonephritis with rigors means cultures plus fluids plus cover, never culture-first alone.',
      'Ascending infection is the rule; haematogenous renal seeding is the exception.',
    ],
    outcome: 'Defervescence within 24 hours, clearing of the urinary sediment, normal white cell count and resolution of flank tenderness, with a sterile follow-up culture.',
    outcomeLost: 'Uncovered Gram-negative bacteraemia progressed to septic shock with acute kidney injury requiring intensive care.',
  },

  {
    n: 2,
    id: 'q02-neonate-hypothermic-bulging-fontanelle',
    title: 'A Five-Day-Old Who Stopped Feeding',
    organism: 'Escherichia coli K1 (neonatal meningitis and sepsis)',
    family: 'Enterobacteriaceae',
    locator: 'Phase 1 presentation: 5-day-old, lethargy, 35.6 °C, poor feeding, bulging fontanelle.',
    vignette:
      'A 5-day-old term baby is brought in lethargic and not feeding, with a temperature of 35.6 °C, irritability on handling, and a full, bulging anterior fontanelle.',
    v: { hr: 178, bpSys: 68, bpDia: 42, rr: 66, temp: 35.6, spo2: 95 },
    vCritical: { hr: 200, bpSys: 60, bpDia: 34, rr: 78, temp: 34.4, spo2: 88 },
    vRecovered: { hr: 140, bpSys: 78, bpDia: 48, rr: 44, temp: 36.9, spo2: 98 },
    presentation: {
      build: 'child', ageYears: 0, skin: 'pale',
      signs: [],
      inspection: ['Lethargic, poor tone', 'Full anterior fontanelle described in the case; not modeled'],
      focus: [0, 0.8, 0.22],
    },
    st: [
      {
        q: 'A 5-day-old is hypothermic and lethargic with a bulging fontanelle. Immediate priority?',
        c: ['Stabilise, take blood cultures and start empirical IV antibiotics at once; do the lumbar puncture once the baby is stable.',
          'In neonatal sepsis with meningism, antibiotics must not wait for cerebrospinal fluid; the LP is done when it is safe, not as a gate.'],
        w: [
          ['Wait for the CSF culture before starting any antibiotic.', 'Culture takes a day or more, and untreated neonatal meningitis causes death or severe disability inside that window.'],
          ['Prescribe oral erythromycin and observe on the postnatal ward.', 'A macrolide does not cover the coliforms that cause neonatal meningitis, and oral therapy is inadequate in a septic neonate.'],
        ],
        ex: 'Neonatal sepsis presents cold rather than hot. A bulging fontanelle moves the case onto the meningeal branch, where empirical IV cover comes first.',
      },
      {
        q: 'The lumbar puncture is done once stable. Which CSF picture fits?',
        c: ['Turbid CSF with neutrophilic pleocytosis, low glucose and high protein, and a Gram-negative lactose-fermenting rod carrying the K1 capsular antigen.',
          'Low glucose with high protein and neutrophils is the bacterial pattern; the K1 capsule matters because it mimics host antigen and evades immunity.'],
        w: [
          ['Clear CSF with lymphocytic pleocytosis and normal glucose and protein.', 'That is the aseptic pattern; here the fluid is turbid with low glucose and high protein.'],
          ['Gram-positive cocci in pairs with a positive coagulase test.', 'Cocci in pairs with positive coagulase are staphylococci, not the rods seen on this smear.'],
        ],
        ex: 'Scenario 2 hands the diagnostic branch three facts: neutrophil-rich turbid CSF, low glucose, and a K1-capsulated lactose fermenter.',
      },
      {
        q: 'Why is this organism so invasive in the first month of life?',
        c: ['A polysialic acid capsule identical to a host neural adhesion molecule lets it survive in blood and enter the CSF while resisting phagocytosis.',
          'Molecular mimicry plus sialic acid means poor opsonisation, and the neonate has little IgM to compensate.'],
        w: [
          ['A protein A coat that binds immunoglobulin backwards and blocks complement.', 'Protein A is a Gram-positive coccal factor; this organism is a Gram-negative rod.'],
          ['An exotoxin that ADP-ribosylates a G protein and opens the blood-brain barrier.', 'ADP-ribosylating toxins act on G proteins inside cells; they are not the invasion mechanism here.'],
        ],
        ex: 'Capsular mimicry explains the invasiveness branch, and it is a different mechanism from the toxin branches of other scenarios.',
      },
      {
        q: 'Which empirical regimen is correct for neonatal meningitis?',
        c: ['IV high-dose ampicillin combined with cefotaxime.',
          'Ampicillin covers Listeria and enterococci while the third-generation cephalosporin covers the coliform; that pair is the correct phase.'],
        w: [
          ['Oral erythromycin or another macrolide as monotherapy.', 'Macrolides are bacteriostatic against these rods and are not a meningitis regimen.'],
          ['IV ceftriaxone alone, at an adult dose.', 'Ceftriaxone alone leaves Listeria uncovered and is avoided in neonates because it displaces bilirubin.'],
        ],
        ex: 'The organism is E. coli K1: the sialic acid capsule mimics neural cell adhesion molecule, and the matrix pairs ampicillin with cefotaxime.',
      },
    ],
    pearls: [
      'Neonatal sepsis can be hypothermic; a bulging fontanelle means meningeal involvement.',
      'Never delay antibiotics for a lumbar puncture in a septic neonate.',
      'Ampicillin plus cefotaxime is the empirical pair; ceftriaxone is avoided in the newborn.',
    ],
    outcome: 'CSF sterilises on repeat puncture at 48 hours, the fontanelle flattens, feeding returns and the baby completes the course with normal neurology.',
    outcomeLost: 'Delayed cover allowed ventriculitis and hydrocephalus requiring neurosurgical drainage.',
  },

  {
    n: 3,
    id: 'q03-bloody-diarrhoea-after-burger',
    title: 'Bloody Diarrhoea After a Barbecue Burger',
    organism: 'Enterohemorrhagic Escherichia coli O157:H7',
    family: 'Enterobacteriaceae',
    locator: 'Phase 1 presentation: 6-year-old, cramping pain, watery then grossly bloody diarrhoea 3 days after undercooked beef.',
    vignette:
      'A 6-year-old presents with agonising abdominal cramps and diarrhoea that began watery and is now frankly bloody, three days after an undercooked hamburger. He is not hot, and his mother says he has passed very little urine today.',
    v: { hr: 118, bpSys: 104, bpDia: 66, rr: 22, temp: 37.2, spo2: 98 },
    presentation: {
      build: 'child', ageYears: 6, skin: 'pale',
      signs: [{ t: 'skin-tent' }], posture: 'guarding-abdomen',
      inspection: ['Pale, tired child', 'Both hands held over the abdomen'],
      focus: [0, 0.85, 0.24],
    },
    st: [
      {
        q: 'Bloody diarrhoea in a child after undercooked beef. What comes first?',
        c: ['Stop any antimotility drug, give no antibiotic, and start isotonic IV fluids with close monitoring of blood count, creatinine and urine output.',
          'The correct phase is withholding antimotility agents and antibiotics while expanding volume with isotonic fluid.'],
        w: [
          ['Give loperamide plus ciprofloxacin to shorten the illness.', 'Antimotility agents hold toxin against the mucosa and antibiotics increase toxin release; both raise the risk of the haemolytic uraemic syndrome.'],
          ['Send home with oral rehydration advice and review in a week.', 'A child with bloody diarrhoea and falling urine output needs the blood count and creatinine watched now, not in a week.'],
        ],
        ex: 'Scenario 3 branches away from ordinary colitis management: no antimotility drug, no antibiotic, fluid plus monitoring instead.',
      },
      {
        q: 'Which stool finding identifies this organism?',
        c: ['Colourless, non-sorbitol-fermenting colonies on sorbitol-MacConkey agar, with stx1 and stx2 genes detected by PCR.',
          'This serotype is sorbitol-negative, and PCR proves toxin production rather than mere carriage.'],
        w: [
          ['Bright pink lactose-fermenting colonies with a positive indole test.', 'That is the ordinary commensal coliform pattern; the discriminating finding is sorbitol negativity.'],
          ['Yellow sucrose-fermenting colonies on TCBS agar.', 'TCBS selects vibrios, and there is no rice-water output or marine exposure here.'],
        ],
        ex: 'Sorbitol negativity plus Shiga toxin genes is the identification branch for this scenario.',
      },
      {
        q: 'Why do antibiotics and antimotility drugs make this infection more dangerous?',
        c: ['Killing the organism releases more Shiga toxin, and slowing the gut keeps toxin in contact with colonic mucosa, from where it reaches renal endothelium.',
          'The toxin binds a glycolipid receptor on endothelial cells, so more circulating toxin means more microangiopathy.'],
        w: [
          ['The toxin is acid-labile, so slowing the gut protects it from gastric acid.', 'The relevant mechanism is mucosal contact time and lysis-driven release, not gastric acid.'],
          ['Antibiotics induce a beta-lactamase that inactivates complement.', 'Complement inactivation is not the mechanism; endothelial injury from toxin is.'],
        ],
        ex: 'This is the toxin-mediated branch: toxin load and endothelial injury, which is why the correct phase avoids both drug classes.',
      },
      {
        q: 'The platelet count is falling and creatinine is rising. What now?',
        c: ['Continue isotonic fluid, monitor blood count, creatinine and urine output, and support the microangiopathic complication; no antibiotics and no antimotility agents.',
          'That is the correct phase: supportive isotonic fluid while watching for the haemolytic uraemic syndrome, with the two harmful classes withheld.'],
        w: [
          ['Start ciprofloxacin to clear the organism faster.', 'Antibiotics increase toxin release and are withheld on this branch.'],
          ['Transfuse platelets routinely as soon as they drop below normal.', 'Routine platelet transfusion in microangiopathy can worsen thrombosis; it is kept for bleeding or procedures.'],
        ],
        ex: 'The organism is EHEC O157:H7: Shiga toxin damages endothelium through the globotriaosylceramide receptor, and management stays supportive.',
      },
    ],
    pearls: [
      'Sorbitol-negative colonies on sorbitol-MacConkey plus stx genes identify EHEC O157:H7.',
      'No antimotility drugs and no antibiotics, because both increase toxin exposure.',
      'Watch platelets, creatinine and urine output for the haemolytic uraemic syndrome.',
    ],
    outcome: 'Diarrhoea settles, renal function and platelets stay in range, and he goes home with advice on hand hygiene and thorough cooking of minced beef.',
    outcomeLost: 'Progressive microangiopathy produced anaemia, thrombocytopenia and dialysis-dependent kidney injury.',
  },

  {
    n: 4,
    id: 'q04-currant-jelly-sputum',
    title: 'Chills and Currant-Jelly Sputum',
    organism: 'Klebsiella pneumoniae (severe lobar pneumonia)',
    family: 'Enterobacteriaceae',
    locator: 'Phase 1 presentation: 55-year-old man with alcohol use disorder, 39.8 °C, pleuritic pain, currant-jelly sputum.',
    vignette:
      'A 55-year-old man with severe alcohol use disorder presents with sudden shaking chills, fever of 39.8 °C, severe pleuritic chest pain, breathlessness and copious thick dark-red sputum. He is confused and drinking poorly.',
    v: { hr: 124, bpSys: 96, bpDia: 58, rr: 30, temp: 39.8, spo2: 90 },
    presentation: {
      build: 'adult', ageYears: 55, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Flushed, sweating, confused', 'Breathing fast, sitting forward'],
      focus: [0, 1.05, 0.2],
    },
    st: [
      {
        q: 'Hypoxic, confused and coughing currant-jelly sputum. First move?',
        c: ['Oxygen, IV access and fluids, blood and sputum cultures, then prompt IV cover aimed at a resistant Gram-negative rod.',
          'This is septic lobar pneumonia in a host at risk of a resistant isolate, so cover starts early rather than after cultures mature.'],
        w: [
          ['Oral amoxicillin now, reassess in the morning.', 'Ampicillin is hydrolysed by extended-spectrum beta-lactamases, and oral therapy is inadequate in a hypoxic septic patient.'],
          ['Wait for the sputum culture before prescribing anything.', 'Culture takes a day or two, and septic pneumonia is treated empirically first.'],
        ],
        ex: 'Scenario 4 opens on the resuscitation-and-cover branch, with host risk factors pushing the choice towards broad Gram-negative cover.',
      },
      {
        q: 'Which laboratory pattern fits this isolate?',
        c: ['Non-motile, heavily capsulated Gram-negative bacilli; hypermucoid pink colonies on MacConkey that pull into a long string; IMViC --++.',
          'The string test reflects the thick capsule, and IMViC --++ is the pattern of this genus.'],
        w: [
          ['Swarming growth across the agar with a strongly positive urease test.', 'Swarming plus rapid urease is the Proteus branch, and this isolate is non-motile.'],
          ['Bright red pigment at room temperature with a positive oxidase test.', 'Room-temperature red pigment is prodigiosin, and oxidase positivity points to a non-fermenter.'],
        ],
        ex: 'Capsule-driven hypermucoid growth plus IMViC --++ is the identification branch here.',
      },
      {
        q: 'How do the capsule and the lobe changes explain the bulging fissure on the film?',
        c: ['A thick polysaccharide capsule resists phagocytosis, and necrotising lobar inflammation with oedema expands the lobe so it bulges across the fissure.',
          'Capsular resistance plus bulky inflammatory oedema is what displaces the fissure.'],
        w: [
          ['A cytotoxin destroys ciliated epithelium and causes bloody rhinorrhoea.', 'The finding is alveolar consolidation with a bulging fissure, not an upper-airway toxin effect.'],
          ['A mucus plug obstructs the bronchus and collapses the lobe.', 'Collapse reduces lobe volume; here the lobe is expanded.'],
        ],
        ex: 'This scenario sits on the capsule-and-necrosis branch, which also explains the blood-stained tenacious sputum.',
      },
      {
        q: 'Which regimen is correct once susceptibilities are known?',
        c: ['IV meropenem or piperacillin-tazobactam, then narrow according to the susceptibility report.',
          'Carbapenems and the beta-lactamase-inhibitor combination survive extended-spectrum enzyme hydrolysis, which is the correct phase.'],
        w: [
          ['IV ampicillin as monotherapy.', 'Extended-spectrum beta-lactamases hydrolyse ampicillin.'],
          ['Oral amoxicillin-clavulanate as an outpatient.', 'Clavulanate does not restore activity against these enzymes, and oral outpatient therapy is wrong for a hypoxic septic patient.'],
        ],
        ex: 'The organism is K. pneumoniae: the capsule and its extended-spectrum beta-lactamases are why the matrix moves to a carbapenem or piperacillin-tazobactam.',
      },
    ],
    pearls: [
      'Hypermucoid colonies with a positive string test plus IMViC --++ point to Klebsiella.',
      'A bulging interlobar fissure with currant-jelly sputum is the classic lobar picture.',
      'Assume extended-spectrum beta-lactamase production when host and isolate fit, and cover accordingly.',
    ],
    outcome: 'Oxygen requirements fall, the consolidation clears radiologically, and he completes therapy with advice about alcohol and aspiration risk.',
    outcomeLost: 'Uncovered resistant infection progressed to necrotising pneumonia, ARDS and septic shock.',
  },

  {
    n: 5,
    id: 'q05-central-line-spiking-fevers',
    title: 'Spiking Fevers on the Surgical ICU',
    organism: 'Serratia marcescens (catheter-related bloodstream infection)',
    family: 'Enterobacteriaceae',
    locator: 'Phase 1 presentation: 62-year-old post-surgical ICU patient with a central line, 39.6 °C, tachycardia, hypotension.',
    vignette:
      'A 62-year-old is on the surgical intensive care unit five days after major surgery with a central venous catheter in place. He develops sudden spiking fevers, severe chills, a heart rate of 128 and a blood pressure of 85/50.',
    v: { hr: 128, bpSys: 85, bpDia: 50, rr: 26, temp: 39.6, spo2: 94 },
    presentation: {
      build: 'adult', ageYears: 62, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Flushed, sweating, shivering', 'Central line dressing visible on the chest'],
      focus: [0, 1.0, 0.24],
    },
    st: [
      {
        q: 'Spiking fever and hypotension with a line in situ. Priority?',
        c: ['Resuscitate with fluid and oxygen, take cultures from the line and a peripheral vein, and remove the central catheter.',
          'A catheter-related bloodstream infection is not cured while the device stays; paired cultures plus removal is the correct phase.'],
        w: [
          ['Keep the line and start cefazolin.', 'A first-generation cephalosporin misses this organism, and biofilm on the line keeps seeding the blood.'],
          ['Send him for a body CT before taking cultures or giving antibiotics.', 'Imaging does not treat shock; cultures and antibiotics come first.'],
        ],
        ex: 'The device branch comes first here: paired cultures, then removal, with resuscitation alongside.',
      },
      {
        q: 'Which finding identifies the isolate?',
        c: ['Gram-negative bacilli that form a bright red pigment when incubated at room temperature, and that are DNase positive.',
          'Red pigment at 25 C together with DNase positivity is the identifying pair.'],
        w: [
          ['Blue-green pigment on Cetrimide agar with a sweet grape-like odour.', 'Pyocyanin and pyoverdin on Cetrimide belong to the pseudomonad branch.'],
          ['Yellow colonies on TCBS agar with darting motility.', 'TCBS yellow means a sucrose-fermenting vibrio, not a nosocomial non-lactose fermenter.'],
        ],
        ex: 'Room-temperature pigment production is the identification branch for this scenario.',
      },
      {
        q: 'Why does the infection persist despite appropriate antibiotics?',
        c: ['The organism builds a biofilm on the catheter surface, where sessile cells are shielded from antibiotics and phagocytes.',
          'Biofilm on plastic is the persistence mechanism, which is why the device has to come out.'],
        w: [
          ['It releases an endotoxin that inactivates beta-lactams.', 'Endotoxin drives fever and shock; it does not destroy antibiotics.'],
          ['It survives inside red blood cells.', 'Erythrocyte survival is not the mechanism here; the biofilm is.'],
        ],
        ex: 'Biofilm persistence is why the tree takes the removal branch rather than switching antibiotics alone.',
      },
      {
        q: 'Correct definitive management?',
        c: ['Extract the central venous catheter and give IV cefepime or ciprofloxacin guided by susceptibility.',
          'Device extraction plus an anti-Gram-negative agent is the correct phase of the tree.'],
        w: [
          ['Retain the line and give cefazolin.', 'Retained devices fail, and cefazolin does not cover this organism.'],
          ['Antibiotic lock therapy alone with the line left in place.', 'Lock therapy is adjunctive prevention, not treatment of established sepsis.'],
        ],
        ex: 'The organism is S. marcescens: the red pigment prodigiosin is a marker, biofilm explains persistence, and the line must be removed.',
      },
    ],
    pearls: [
      'Prodigiosin appears only at room temperature, so a 37 C-only culture can miss the marker.',
      'Catheter-related bloodstream infection needs paired cultures and device removal.',
      'Biofilm is the reason antibiotics alone fail while a line stays in place.',
    ],
    outcome: 'Fevers settle within 12 hours of line removal, vasopressors stop, and repeat cultures are sterile.',
    outcomeLost: 'Retained-device sepsis progressed to multi-organ failure.',
  },
]

export const QUANTARAY_1_5 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const QUANTARAY_1_5_SPECS = specs

