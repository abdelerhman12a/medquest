// Case roster. All cases are original educational write-ups grounded in the reviewed textbook
// "Infection and Immunity (S5), Theoretical, Zagazig National University 2027" - Section 1: Bacteriology.
// `source` cites the printed page range for student review. The textbook PDF and its figures are never redistributed.
// Vitals are a game mechanic, not a validated physiological model.

import { QUANTARAY_CASES, QUANTARAY_SECTION } from './quantaray/index.js'

export const SECTIONS = [
  { id: 'bacteriology-1', title: 'General Bacteriology I', subtitle: 'Gram-positive cocci, Gram-negative cocci, and Gram-positive bacilli. Textbook Section 1, printed pages 1-55.' },
  { id: 'bacteriology-2', title: 'General Bacteriology II', subtitle: 'Enterobacteriaceae, curved Gram-negatives, non-fermenters and Mycobacteria. Textbook Section 1, printed pages 56-135.' },
  // Thirty clinical decision trees from the student's Quantaray PDF, played on the same engine.
  { id: QUANTARAY_SECTION.id, title: QUANTARAY_SECTION.title, subtitle: QUANTARAY_SECTION.blurb },
]

const BOOK = 'Infection and Immunity (S5) Theoretical - Section 1: Bacteriology'

export const CASES = [
  {
    id: 'staph-aureus-abscess',
    presentation: {
      // Visible findings from the vignette: red fluctuant forearm swelling, fever.
      build: 'adult', ageYears: 24, skin: 'flushed',
      signs: [{ t: 'abscess', site: 'forearm-left' }],
      inspection: ['Red, hot, fluctuant swelling on the left forearm with a pointing pus head', 'Flushed, feverish face'],
      focus: [-0.22, 1.0, 0.30],
    },
    // Localized/chronic case: a wrong choice costs a heart but does not crash the patient.
    deterioratesOnError: false,
    sectionId: 'bacteriology-1',
    section: 'General Bacteriology I',
    contentStatus: 'book',
    title: 'Fever After a Skin Abscess',
    organism: 'Staphylococcus aureus',
    family: 'Gram-Positive Cocci',
    vignette: 'A 24-year-old man presents with a painful, red, fluctuant swelling on his forearm that has grown over 4 days, now with fever and chills. He is a known carrier with nasal colonization and had a similar abscess last year treated at another hospital with antibiotics that "did not fully work".',
    source: `${BOOK}, printed pp. 3-6 (S. aureus diseases, diagnosis, MRSA).`,
    vitalsInitial: { hr: 108, bpSys: 112, bpDia: 72, rr: 19, temp: 38.9, spo2: 98 },
    vitalsRecovered: { hr: 76, bpSys: 118, bpDia: 76, rr: 15, temp: 37.0, spo2: 99 },
    vitalsCritical: { hr: 128, bpSys: 90, bpDia: 55, rr: 26, temp: 39.8, spo2: 94 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'The patient points to a fluctuant, pus-filled swelling on the forearm. What is the key first step in managing this abscess?',
        options: [
          { id: 'a', text: 'Assess the lesion and plan surgical evacuation (drainage) of the pus collection, sending pus for culture.', correct: true, feedback: 'Any pus collection, e.g. an abscess, has to be surgically evacuated - and pus is the right specimen for culture.' },
          { id: 'b', text: 'Start oral antibiotics alone and review him in two weeks.', feedback: 'Antibiotics without draining a formed abscess leave the pus collection in place and the fever persists.' },
          { id: 'c', text: 'Apply ice and a tight bandage to limit the spread.', feedback: 'Compression does not treat a pus collection; it delays definitive management.' },
        ],
        explain: 'S. aureus is pyogenic: neutrophils are killed and pus is formed. The cornerstone of treating a localized abscess is drainage, with targeted antibiotics guided by susceptibility testing (pp. 3-5).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Pus is sent to the lab. Which finding set identifies S. aureus and distinguishes it from streptococci?',
        options: [
          { id: 'a', text: 'Gram-positive cocci in clusters between pus cells, catalase-positive, coagulase-positive.', correct: true, feedback: 'Clusters of Gram-positive cocci plus a positive catalase test separate staphylococci from streptococci (catalase-negative); coagulase positivity identifies S. aureus.' },
          { id: 'b', text: 'Gram-positive cocci in chains, catalase-negative, bacitracin-sensitive.', feedback: 'Chains with negative catalase and bacitracin sensitivity describe Streptococcus pyogenes, not staphylococci.' },
          { id: 'c', text: 'Gram-negative diplococci inside pus cells, oxidase-positive.', feedback: 'That describes Neisseria. The smear here shows Gram-positive cocci.' },
        ],
        explain: 'Lab identification: Gram-stained smear (clusters among pus cells), culture on blood/nutrient agar, positive catalase (vs streptococci) and positive coagulase & DNase (p. 5).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'Culture grows S. aureus. Susceptibility testing shows resistance to all beta-lactams, mediated by an altered penicillin-binding protein from the mecA gene. What is the diagnosis?',
        options: [
          { id: 'a', text: 'Methicillin-resistant Staphylococcus aureus (MRSA) infection.', correct: true, feedback: 'The mecA gene changes the PBP receptor and confers resistance to all beta-lactam antimicrobials - this is MRSA.' },
          { id: 'b', text: 'Penicillinase-producing S. aureus treatable with cloxacillin.', feedback: 'Plasmid penicillinase (about 90% of S. aureus) is overcome by penicillinase-resistant penicillins - but mecA-mediated resistance covers ALL beta-lactams.' },
          { id: 'c', text: 'Vancomycin-resistant S. aureus (VRSA).', feedback: 'VRSA requires documented vancomycin resistance, which is not shown here.' },
        ],
        explain: 'Textbook resistance patterns (p. 6): penicillinase (plasmid, ~90%) vs MRSA (mecA - resistance across all beta-lactams; the textbook names vancomycin as drug of choice) vs VRSA (linezolid or streptogramins). Current local protocols may differ.',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the definitive treatment plan for this MRSA abscess with systemic signs?',
        options: [
          { id: 'a', text: 'Surgical drainage plus vancomycin, guided by the susceptibility report.', correct: true, feedback: 'The pus is evacuated and vancomycin - named by the textbook as the drug of choice for MRSA (p. 6) - controls the infection. Local protocols may differ.' },
          { id: 'b', text: 'High-dose oral amoxicillin for 5 days.', feedback: 'Amoxicillin is a beta-lactam; mecA-mediated MRSA is resistant to the whole class.' },
          { id: 'c', text: 'Topical mupirocin to the abscess alone.', feedback: 'Mupirocin ointment is used to decolonize nasal carriers, not to treat an established abscess with fever.' },
        ],
        explain: 'Prevention in hospitals: hand hygiene, contact precautions for MRSA patients, mupirocin or relocation for carrier healthcare workers; no vaccine exists yet (p. 6).',
      },
    ],
    pearls: [
      'A pus collection must be drained - antibiotics alone are not enough (p. 5).',
      'Catalase test: staphylococci positive, streptococci negative (p. 5).',
      'mecA = altered PBP = resistance to ALL beta-lactams; drug of choice is vancomycin (p. 6).',
    ],
    outcome: 'After drainage and targeted antibiotics, the fever settles over the following days and the wound granulates. He is educated about nasal carriage and hygiene to prevent recurrence.',
    outcomeLost: 'The undrained abscess seeded the bloodstream. He progressed to invasive staphylococcal sepsis requiring ICU care.',
  },

  {
    id: 'strep-pharyngitis',
    presentation: {
      // 9-year-old child: fever, tender enlarged cervical lymph nodes.
      build: 'child', ageYears: 9, skin: 'flushed',
      signs: [{ t: 'lymph-nodes' }],
      inspection: ['Child with flushed cheeks', 'Tender enlarged lumps on both sides of the neck (cervical lymph nodes)'],
      focus: [-0.54, 0.95, 0],
    },
    // Localized/chronic case: a wrong choice costs a heart but does not crash the patient.
    deterioratesOnError: false,
    sectionId: 'bacteriology-1',
    section: 'General Bacteriology I',
    contentStatus: 'book',
    title: 'Sore Throat With a White Exudate',
    organism: 'Streptococcus pyogenes (Group A)',
    family: 'Gram-Positive Cocci',
    vignette: 'A 9-year-old child is brought in with a painful sore throat and fever for 2 days. Examination shows enlarged tonsils covered by a whitish-grey exudate and tender enlarged cervical lymph nodes.',
    source: `${BOOK}, printed pp. 8-14 (Streptococcus pyogenes infections, diagnosis, treatment).`,
    vitalsInitial: { hr: 110, bpSys: 105, bpDia: 68, rr: 20, temp: 38.7, spo2: 99 },
    vitalsRecovered: { hr: 84, bpSys: 108, bpDia: 70, rr: 16, temp: 36.9, spo2: 99 },
    vitalsCritical: { hr: 126, bpSys: 92, bpDia: 58, rr: 26, temp: 39.7, spo2: 95 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'This picture - acute follicular tonsillitis - is the most common infection caused by which organism?',
        options: [
          { id: 'a', text: 'Streptococcus pyogenes (Group A beta-hemolytic streptococcus).', correct: true, feedback: 'Acute follicular tonsillitis with whitish-grey tonsillar exudate, fever and cervical lymphadenopathy is the commonest S. pyogenes infection.' },
          { id: 'b', text: 'Corynebacterium diphtheriae.', feedback: 'Diphtheria forms a tough adherent pseudomembrane that bleeds on removal, with a severely toxic child and bull neck - a different picture.' },
          { id: 'c', text: 'Staphylococcus aureus.', feedback: 'S. aureus causes pyogenic skin and invasive infections, not exudative follicular tonsillitis.' },
        ],
        explain: 'S. pyogenes colonizes pharyngeal mucosa and spreads by droplets or contact; localized pyogenic infection of the tonsils is its hallmark (pp. 9, 12).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Which investigation approach confirms the diagnosis?',
        options: [
          { id: 'a', text: 'Throat swab cultured on blood agar: beta-hemolytic colonies, Gram-positive cocci in chains, catalase-negative, bacitracin-sensitive.', correct: true, feedback: 'This is the classic identification chain for S. pyogenes; group A antigen can also be detected by latex agglutination.' },
          { id: 'b', text: 'Blood agar showing greenish alpha-hemolysis with optochin sensitivity.', feedback: 'Alpha-hemolysis points to pneumococci or viridans streptococci, not Group A.' },
          { id: 'c', text: 'Stool culture on MacConkey agar.', feedback: 'The infection is pharyngeal; the specimen is a throat (pharyngeal) swab.' },
        ],
        explain: 'Identification: beta-hemolytic colonies, catalase negative (vs staphylococci), bacitracin sensitive (vs group B) (pp. 13-14).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'The diagnosis is confirmed as Group A streptococcal pharyngitis. Why must this infection be treated promptly and completely, beyond relieving the sore throat?',
        options: [
          { id: 'a', text: 'To prevent post-streptococcal non-suppurative sequelae that can follow recovery from the initial infection.', correct: true, feedback: 'Poststreptococcal diseases (non-suppurative inflammations such as rheumatic fever and glomerulonephritis) may occur after recovery - timely treatment is protective.' },
          { id: 'b', text: 'Because untreated pharyngitis always progresses to diphtheria.', feedback: 'Diphtheria is a different organism; this is not a progression pathway.' },
          { id: 'c', text: 'Because the exudate will calcify and obstruct the airway within hours.', feedback: 'The tonsillar exudate of streptococcal pharyngitis does not behave like a diphtheritic pseudomembrane.' },
        ],
        explain: 'Poststreptococcal diseases are non-suppurative inflammations occurring after recovery from the initial infection (p. 14).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct antimicrobial plan?',
        options: [
          { id: 'a', text: 'Penicillin; if the child is hypersensitive to penicillin, give erythromycin or azithromycin.', correct: true, feedback: 'S. pyogenes remains susceptible to penicillin; macrolides are the alternative in penicillin allergy. The fever and exudate resolve over the next days.' },
          { id: 'b', text: 'Vancomycin as first line for all children.', feedback: 'Vancomycin is reserved for problems like MRSA - a needless escalation here.' },
          { id: 'c', text: 'No antibiotics - streptococcal pharyngitis never needs treatment.', feedback: 'Treatment shortens illness and protects against post-streptococcal sequelae.' },
        ],
        explain: 'Treatment: penicillin; erythromycin or its long-acting derivative azithromycin for the penicillin-hypersensitive (p. 14).',
      },
    ],
    pearls: [
      'Follicular tonsillitis with whitish-grey exudate = S. pyogenes until proven otherwise (p. 12).',
      'Catalase negative + bacitracin sensitive + beta hemolysis = Group A streptococcus (p. 14).',
      'Treat to prevent non-suppurative post-streptococcal sequelae (p. 14).',
    ],
    outcome: 'On penicillin the fever and exudate settle over the following days, and he returns to school after completing the course - with no post-streptococcal complications.',
    outcomeLost: 'Untreated, the infection smoldered; weeks later a non-suppurative post-streptococcal complication developed.',
  },

  {
    id: 'meningococcemia',
    presentation: {
      // Dusky/mottled skin with a purpuric, non-blanching rash on the extremities.
      build: 'adult', ageYears: 18, skin: 'dusky',
      signs: [{ t: 'purpura', sites: ['foot-left', 'foot-right', 'hand-left', 'hand-right'] }],
      inspection: ['Dusky, mottled skin', 'Dark purplish-red spots and patches (purpuric rash) spreading over the feet and hands'],
      focus: [0.71, 1.1, 0],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-1',
    section: 'General Bacteriology I',
    contentStatus: 'book',
    title: 'Sudden Headache and Neck Rigidity',
    organism: 'Neisseria meningitidis',
    family: 'Gram-Negative Cocci',
    vignette: 'An 18-year-old university student living in a crowded dormitory is rushed in with sudden severe headache, photophobia, projectile vomiting and high fever. His neck is rigid. While you examine him, a purpuric rash begins to appear on his legs.',
    source: `${BOOK}, printed pp. 26-30 (N. meningitidis, cerebrospinal meningitis, lab diagnosis, emergency treatment).`,
    vitalsInitial: { hr: 124, bpSys: 100, bpDia: 62, rr: 24, temp: 39.6, spo2: 96 },
    vitalsRecovered: { hr: 82, bpSys: 118, bpDia: 74, rr: 16, temp: 37.0, spo2: 99 },
    vitalsCritical: { hr: 140, bpSys: 82, bpDia: 48, rr: 30, temp: 40.2, spo2: 91 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Headache, photophobia, neck rigidity, projectile vomiting, high fever - and now a purpuric rash. How do you classify this situation?',
        options: [
          { id: 'a', text: 'Suspected acute cerebrospinal meningitis with early meningococcemia - a medical emergency requiring immediate action.', correct: true, feedback: 'The textbook is explicit: this condition is a MEDICAL EMERGENCY. Meningococcemia adds endotoxic shock, purpura and disseminated coagulopathy.' },
          { id: 'b', text: 'A routine viral illness - send him home with antipyretics.', feedback: 'Neck rigidity, projectile vomiting and a purpuric rash are red flags no clinician can send home.' },
          { id: 'c', text: 'Tension headache - book an outpatient MRI next week.', feedback: 'High fever with meningeal signs is never tension headache.' },
        ],
        explain: 'Meningitis: sudden severe headache, photophobia, neck and back rigidity, projectile vomiting, high fever proceeding to coma. Meningococcemia: shock, skin rash, multiorgan failure (p. 28).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'A lumbar puncture is performed. Which CSF profile supports acute bacterial (meningococcal) meningitis?',
        options: [
          { id: 'a', text: 'Turbid CSF under tension, cell count over 20,000/mm3 mainly polymorphonuclear leukocytes, low glucose, high protein.', correct: true, feedback: 'This is exactly the textbook CSF picture of pyogenic meningitis - and the smear comes next.' },
          { id: 'b', text: 'Clear CSF, 2-5 cells/mm3, normal glucose and protein.', feedback: 'That is a normal CSF profile - incompatible with this clinical picture.' },
          { id: 'c', text: 'Bloody CSF with red cells predominating and xanthochromia only.', feedback: 'That pattern suggests hemorrhage, not the purulent CSF of meningococcal meningitis.' },
        ],
        explain: 'CSF in pyogenic meningitis: turbid and under tension, >20,000 cells/mm3 (mainly PMNL), low glucose, high protein (p. 28).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'The Gram-stained smear of the centrifuged CSF deposit shows Gram-negative diplococci inside and outside pus cells. What does this mean for your next action?',
        options: [
          { id: 'a', text: 'This picture is DIAGNOSTIC of meningococci - start immediate empirical IV antibiotics without waiting for culture results.', correct: true, feedback: 'The textbook stresses: the physician must start immediate empirical antibiotics without waiting for culture and susceptibility results.' },
          { id: 'b', text: 'Suggestive only - withhold all treatment until the 48-hour culture report.', feedback: 'Waiting is how meningococcemia kills. The smear picture is diagnostic and mandates immediate treatment.' },
          { id: 'c', text: 'It indicates contamination - repeat the lumbar puncture tomorrow.', feedback: 'Intracellular Gram-negative diplococci in turbid CSF are not contamination.' },
        ],
        explain: 'The textbook states verbatim: "This picture is DIAGNOSTIC and physician must start immediate empirical antibiotics without waiting for the results of culture and antibiotic susceptibility" (p. 28). Latex agglutination can detect the capsular polysaccharide (pp. 26, 28-29). No test in this case delays the antibiotic.',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct immediate treatment, and what must you arrange for his dormitory contacts?',
        options: [
          { id: 'a', text: 'IV third-generation cephalosporin (ceftriaxone or cefotaxime) now; chemoprophylaxis with oral rifampin for household and close contacts.', correct: true, feedback: 'Empiric IV ceftriaxone/cefotaxime is started immediately and adjusted later by susceptibility; rifampin reaches good salivary concentrations and is given to household contacts and healthcare workers.' },
          { id: 'b', text: 'Oral paracetamol and observation for 72 hours before deciding on antibiotics.', feedback: 'Observation without antibiotics in meningococcemia is fatal delay.' },
          { id: 'c', text: 'IV antibiotics for the patient, and no action needed for contacts.', feedback: 'Close contacts need chemoprophylaxis - serogroup A in particular spreads rapidly by droplets.' },
        ],
        explain: 'Treatment: immediate empiric IV ceftriaxone/cefotaxime; amoxicillin added for immunocompromised. Prophylaxis: oral rifampin for household contacts, healthcare and laboratory personnel (p. 30).',
      },
    ],
    pearls: [
      'Meningococcal meningitis is a medical emergency - treat on the diagnostic smear, never wait for culture (p. 29).',
      'CSF: turbid, under tension, >20,000 PMNL/mm3, low glucose, high protein (p. 28).',
      'Protect contacts with oral rifampin chemoprophylaxis (p. 30).',
    ],
    outcome: 'Immediate IV ceftriaxone halted the bacteremia. The rash fades, the fever settles, and he recovers without neurological deficit. His dormitory contacts receive rifampin prophylaxis.',
    outcomeLost: 'The delay allowed fulminant meningococcemia: endotoxic shock, disseminated coagulopathy and multiorgan failure.',
  },

  {
    id: 'diphtheria',
    presentation: {
      // Severely toxic child: marked neck swelling (bull neck) and a grey
      // Mouth held open for inspection; the pharyngeal membrane is a textual
      // scenario finding only (not rendered anatomically on the low-poly model).
      build: 'child', ageYears: 6, skin: 'dusky', face: 'open-mouth-membrane',
      signs: [{ t: 'bull-neck' }],
      inspection: ['Severely toxic, dusky-looking child', 'Markedly swollen neck (bull neck)', 'Mouth held open for inspection - scenario finding, not rendered anatomically: a grey pharyngeal membrane over both tonsils'],
      focus: [-0.54, 0.95, 0],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-1',
    section: 'General Bacteriology I',
    contentStatus: 'book',
    title: 'The Bull-Neck Child',
    organism: 'Corynebacterium diphtheriae',
    family: 'Non-Spore-Forming Gram-Positive Bacilli',
    vignette: 'A 6-year-old child with incomplete vaccination is brought in with a 3-day sore throat and low-grade fever. He looks severely toxic. His neck is markedly swollen, and there is a grey, tough membrane over both tonsils that bleeds when the intern tries to swab it.',
    source: `${BOOK}, printed pp. 32-36 (C. diphtheriae, diphtheria toxin, diagnosis and treatment).`,
    vitalsInitial: { hr: 118, bpSys: 104, bpDia: 66, rr: 24, temp: 38.2, spo2: 95 },
    vitalsRecovered: { hr: 88, bpSys: 108, bpDia: 70, rr: 18, temp: 37.0, spo2: 99 },
    vitalsCritical: { hr: 132, bpSys: 88, bpDia: 52, rr: 32, temp: 38.9, spo2: 89 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'A toxic child, low-grade fever, markedly enlarged cervical lymph nodes (bull neck), and a tough adherent pharyngeal pseudomembrane that bleeds on removal. What is the most likely diagnosis?',
        options: [
          { id: 'a', text: 'Pharyngeal (tonsillar) diphtheria.', correct: true, feedback: 'Pseudomembrane that bleeds on removal, bull neck and a severely toxic child with only low-grade fever is the classic diphtheria picture.' },
          { id: 'b', text: 'Streptococcal follicular tonsillitis.', feedback: 'Streptococcal exudate is whitish-grey and wipes off; it does not form a tough bleeding pseudomembrane with bull neck.' },
          { id: 'c', text: 'Infectious mononucleosis.', feedback: 'Mononucleosis can mimic the exudate but not the bleeding pseudomembrane, toxemia and bull neck.' },
        ],
        explain: 'Local multiplication causes necrosis; fibrinous exudate with necrotic cells forms a tough adherent pseudomembrane that bleeds on removal and may block the airway (p. 34).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Diphtheria is diagnosed mainly clinically. Why do you NOT wait for laboratory confirmation before treating?',
        options: [
          { id: 'a', text: 'Because the exotoxin causes irreversible damage - antitoxin must be given immediately to any suspected case.', correct: true, feedback: 'The textbook is explicit: antitoxin is given immediately to any suspected case without waiting for lab diagnosis, to avoid irreversible toxin damage.' },
          { id: 'b', text: 'Because lab diagnosis of diphtheria does not exist.', feedback: 'Lab confirmation exists (culture on Loeffler serum and blood tellurite, PCR for the tox gene, Elek toxigenicity test) - but treatment never waits for it.' },
          { id: 'c', text: 'Because antibiotics reverse the toxin effect instantly.', feedback: 'Antibiotics stop the organism, but only antitoxin neutralizes circulating toxin - and neither reverses damage already done.' },
        ],
        explain: 'Diagnosis is mainly clinical; confirmation by culture (Loeffler serum, blood tellurite), PCR for the tox gene, and Elek toxigenicity testing (p. 35).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'Which mechanism explains why this child has cardiac and neurological signs while blood cultures remain negative?',
        options: [
          { id: 'a', text: 'The exotoxin diffuses into the blood (toxemia) affecting cardiac cells and nerves, while the organism itself is NOT invasive - no bacteremia occurs.', correct: true, feedback: 'The toxin - produced only by strains lysogenized by phage carrying the tox gene - inhibits protein synthesis causing cell necrosis, myocarditis and neuropathy.' },
          { id: 'b', text: 'Massive bacteremia seeds the heart and nerves directly.', feedback: 'C. diphtheriae is non-invasive; the systemic effects are toxemia, not bacteremia.' },
          { id: 'c', text: 'The pseudomembrane releases spores into the circulation.', feedback: 'C. diphtheriae is a non-spore-forming bacillus.' },
        ],
        explain: 'Diphtheria toxin (A-B exotoxin from phage-lysogenized strains) inhibits protein synthesis; a toxoid is made with 0.3% formalin for vaccination (p. 33).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct immediate management?',
        options: [
          { id: 'a', text: 'Give diphtheria antitoxin immediately, plus penicillin or erythromycin, with airway watch and support.', correct: true, feedback: 'Antitoxin neutralizes free toxin; penicillin or erythromycin inhibits the organism. The membrane loosens and the airway stays clear.' },
          { id: 'b', text: 'Start IV ceftriaxone alone and review in one week.', feedback: 'Without antitoxin the circulating toxin continues to damage heart and nerves.' },
          { id: 'c', text: 'Surgical excision of the pseudomembrane under general anesthesia as first step.', feedback: 'Forcible removal bleeds and risks the airway; antitoxin and antibiotics come first, with airway support if obstruction threatens.' },
        ],
        explain: 'Death comes from airway obstruction, nerve paralysis (swallowing, speech) and myocarditis with heart failure - all toxin effects (p. 34).',
      },
    ],
    pearls: [
      'Pseudomembrane that bleeds on removal + bull neck + low-grade fever = diphtheria (p. 34).',
      'Suspect diphtheria = give antitoxin NOW; confirmation (Elek test, PCR for tox gene) later (p. 35).',
      'Toxemia without bacteremia: the toxin travels, the organism stays (p. 34).',
    ],
    outcome: 'Antitoxin given on clinical suspicion neutralized the circulating toxin. With penicillin the membrane cleared over days, and his heart and nerves recovered. His vaccination was completed before discharge.',
    outcomeLost: 'Without antitoxin the toxin fixed to tissues: progressive myocarditis and neuropathy, and the extending pseudomembrane obstructed the airway.',
  },

  {
    id: 'tetanus',
    presentation: {
      // Trismus with a fixed drawn-back grin, painful arching spasms
      // and sweating during spasms (mirrors the stage-1 prompt vocabulary).
      build: 'adult', ageYears: 35, face: 'grin', posture: 'arched',
      signs: [{ t: 'sweat' }],
      inspection: ['Jaw clenched in a fixed, drawn-back grin', 'Back arches in painful spasms', 'Sweating during the spasms'],
      focus: [-0.83, 1.25, 0],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-1',
    section: 'General Bacteriology I',
    contentStatus: 'book',
    title: 'The Rusty Nail',
    organism: 'Clostridium tetani',
    family: 'Spore-Forming Gram-Positive Bacilli',
    vignette: 'A 35-year-old farmer stepped on a rusty nail in the field 8 days ago and never sought care. He now cannot open his mouth fully, his back arches in painful spasms when the curtain light touches his face, and his reflexes are strikingly exaggerated. Vaccination status unknown.',
    source: `${BOOK}, printed pp. 44-47 (C. tetani, tetanospasmin, clinical tetanus, treatment and prevention).`,
    vitalsInitial: { hr: 112, bpSys: 128, bpDia: 84, rr: 22, temp: 38.0, spo2: 95 },
    vitalsRecovered: { hr: 78, bpSys: 118, bpDia: 76, rr: 15, temp: 36.9, spo2: 99 },
    vitalsCritical: { hr: 130, bpSys: 95, bpDia: 58, rr: 30, temp: 39.0, spo2: 88 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Trismus (lockjaw), painful descending muscle spasms, hyperreflexia triggered by light, after a deep penetrating wound. What is the diagnosis and how is it made?',
        options: [
          { id: 'a', text: 'Tetanus - a clinical diagnosis; do not wait for laboratory confirmation.', correct: true, feedback: 'Tetanus is diagnosed clinically, and prompt antitoxin treatment is crucial as a life-saving measure without waiting for lab diagnosis.' },
          { id: 'b', text: 'Meningitis - perform a lumbar puncture before any treatment.', feedback: 'No headache, photophobia or projectile vomiting; the picture is spastic paralysis, not meningism.' },
          { id: 'c', text: 'Anxiety attack - reassure and discharge.', feedback: 'Trismus and opisthotonus with a contaminated wound are not anxiety.' },
        ],
        explain: 'Spores enter through deep penetrating trauma; after germination the toxin travels by retrograde axonal spread to the CNS - the organism stays at the wound, no bacteremia (p. 45).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Tetanospasmin causes this picture by which mechanism?',
        options: [
          { id: 'a', text: 'It blocks release of the inhibitory neurotransmitters glycine and GABA at spinal synapses, leaving excitatory signals unopposed.', correct: true, feedback: 'Unopposed excitation produces painful spastic paralysis and hyperreflexia, descending from the masseter to back and limbs; death follows diaphragm spasm.' },
          { id: 'b', text: 'It activates adenylate cyclase, raising cAMP in muscle cells.', feedback: 'That is the cholera toxin mechanism in intestinal epithelium - a different A-B toxin.' },
          { id: 'c', text: 'It directly destroys muscle fibers with a protease.', feedback: 'Tetanospasmin acts on spinal synapses, not on muscle tissue.' },
        ],
        explain: 'Spores have a drum-stick appearance; the plasmid-mediated A-B toxin acts centrally; natural infection gives too little toxin to protect against a second attack (pp. 44-45).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'He had a single small puncture wound that looked trivial. Why did the toxin still reach the CNS, and what does that tell you about the wound?',
        options: [
          { id: 'a', text: 'Deep penetrating wounds create anaerobic conditions where spores germinate; the toxin then ascends by retrograde axonal spread - so the wound needs surgical debridement.', correct: true, feedback: 'C. tetani is a strict anaerobe; deep contaminated punctures are the classic source. Debridement removes the source of further toxin.' },
          { id: 'b', text: 'The wound is irrelevant - the toxin came from food.', feedback: 'Tetanus follows traumatic spore introduction; foodborne botulism is a different disease.' },
          { id: 'c', text: 'Only large open fractures can produce tetanus.', feedback: 'Even a small rusty-nail puncture is enough - depth and anaerobiasis matter, not size.' },
        ],
        explain: 'Spores are widespread in soil (especially agricultural soil with farm animals; horses are the main reservoir) and enter via deep penetrating trauma (p. 45).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct treatment package?',
        options: [
          { id: 'a', text: 'Respiratory support and muscle relaxants, surgical wound debridement, early IM human tetanus immunoglobulin (HTIG), and penicillin G or metronidazole.', correct: true, feedback: 'HTIG neutralizes free toxin before it fixes to tissues (preferred over horse serum to avoid anaphylaxis); antibiotics limit further toxin production. Spasms ease over days.' },
          { id: 'b', text: 'Tetanus toxoid vaccine alone as the acute treatment.', feedback: 'The toxoid prevents future disease but acts too slowly to neutralize toxin already circulating.' },
          { id: 'c', text: 'High-dose IV steroids to suppress the immune system.', feedback: 'The problem is a neurotoxin, not inflammation; steroids do nothing and delay real treatment.' },
        ],
        explain: 'Prevention: toxoid at 2, 4, 6 and 18 months with boosters (every 10 years, in pregnancy, for the wounded) - tetanus is completely preventable (pp. 46-47).',
      },
    ],
    pearls: [
      'Tetanus is a clinical diagnosis - treat first, confirm later (p. 46).',
      'Tetanospasmin blocks glycine/GABA: unopposed excitation, descending spasms (p. 45).',
      'HTIG early + debridement + penicillin/metronidazole + respiratory support (p. 46).',
    ],
    outcome: 'With HTIG, debridement, metronidazole and ICU support, the spasms gradually subside over the following weeks. He survives and is started on active immunization - natural infection does not protect him next time.',
    outcomeLost: 'Spasm reached the diaphragm. Without early antitoxin and respiratory support, he died of respiratory paralysis.',
  }
]

CASES.push(
  {
    id: 'upec-pyelonephritis',
    presentation: {
      // High fever with rigors; the patient guards her tender right flank.
      build: 'adult', ageYears: 22, skin: 'flushed', shivering: true, posture: 'guarding-right-flank',
      signs: [],
      inspection: ['Shivering with rigors', 'Guarding her right flank with her hand', 'Flushed and feverish'],
      focus: [-0.02, 1.1, -0.2],
    },
    // Localized/chronic case: a wrong choice costs a heart but does not crash the patient.
    deterioratesOnError: false,
    sectionId: 'bacteriology-2',
    section: 'General Bacteriology II',
    contentStatus: 'book',
    title: 'Fever, Rigors and Flank Pain',
    organism: 'Uropathogenic Escherichia coli (UPEC)',
    family: 'Enterobacteriaceae',
    vignette: 'A 22-year-old woman presents with 2 days of severe burning urination, urinary frequency and urgency, now with high fever, rigors and marked right costovertebral angle tenderness.',
    source: `${BOOK}, printed pp. 56-60 (E. coli characters, UTI, lab diagnosis, treatment).`,
    vitalsInitial: { hr: 114, bpSys: 110, bpDia: 70, rr: 20, temp: 39.2, spo2: 98 },
    vitalsRecovered: { hr: 78, bpSys: 118, bpDia: 76, rr: 16, temp: 37.1, spo2: 99 },
    vitalsCritical: { hr: 132, bpSys: 88, bpDia: 54, rr: 28, temp: 40.1, spo2: 93 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Dysuria and frequency suggest a urinary tract infection. What tells you this is upper tract (pyelonephritis) rather than simple cystitis?',
        options: [
          { id: 'a', text: 'High fever with rigors plus flank pain and costovertebral angle tenderness.', correct: true, feedback: 'Systemic signs (fever, rigors) with CVA tenderness localize the infection to the kidney - this changes management.' },
          { id: 'b', text: 'The burning sensation during urination.', feedback: 'Dysuria occurs in cystitis too; it does not localize to the kidney.' },
          { id: 'c', text: 'The patient\'s age and gender.', feedback: 'Young women are at risk for UTI generally, but localization comes from the clinical signs.' },
        ],
        explain: 'The source of E. coli causing UTI is the patient\'s own colonic flora colonizing the urogenital area (p. 58).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Which laboratory approach confirms the diagnosis and guides therapy?',
        options: [
          { id: 'a', text: 'Urine culture on MacConkey and blood agar, with colony morphology, Gram stain, biochemical reactions and susceptibility testing.', correct: true, feedback: 'Culture identifies the growth after 24 h by morphology, Gram stain and biochemical reactions - and susceptibility testing is essential because resistant (including ESBL) strains are widespread.' },
          { id: 'b', text: 'Blood culture alone, no urine testing.', feedback: 'Urine is the specimen for UTI; blood culture is for invasive disease.' },
          { id: 'c', text: 'Gram stain of the urine as the final answer.', feedback: 'Gram-stained smears are mainly useful in specimens normally devoid of flora such as CSF - culture is the key for urine.' },
        ],
        explain: 'Lab diagnosis: specimen urine; culture on MacConkey and blood agar at 37°C; identification after 24 h (p. 60).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'The culture grows rose-pink colonies on MacConkey. The isolate is indole-positive, methyl-red positive, VP-negative, citrate-negative (IMViC ++--). What is the organism?',
        options: [
          { id: 'a', text: 'Escherichia coli - a lactose fermenter with the classic IMViC ++-- pattern.', correct: true, feedback: 'Rose-pink (lactose-fermenting) colonies plus IMViC ++-- identifies E. coli; its fimbrial adhesins, K capsule and hemolysins drive pyelonephritis.' },
          { id: 'b', text: 'Pseudomonas aeruginosa.', feedback: 'Pseudomonas is a non-fermenter (pale colonies) and oxidase-positive - a different profile.' },
          { id: 'c', text: 'Salmonella Typhi.', feedback: 'Salmonella is a lactose NON-fermenter producing pale colonies on MacConkey.' },
        ],
        explain: 'UPEC virulence: fimbrial adhesins bind urinary epithelium, K antigen blocks phagocytosis, hemolysins damage the kidney (p. 58).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct treatment principle for this extra-intestinal E. coli infection?',
        options: [
          { id: 'a', text: 'Antibiotic therapy guided by in-vitro susceptibility testing, because resistant strains (especially ESBL producers) are widespread - with fluids and antipyretics.', correct: true, feedback: 'Susceptibility-guided therapy controls the infection; she defervesces within 24-48 hours and steps down to oral therapy.' },
          { id: 'b', text: 'Any antibiotic blindly - all E. coli are uniformly sensitive.', feedback: 'Resistance, including ESBL-producing strains, is widespread - blind therapy fails and breeds more resistance.' },
          { id: 'c', text: 'Cranberry juice and rest, no antibiotics.', feedback: 'Febrile upper UTI needs real antimicrobial therapy to prevent sepsis.' },
        ],
        explain: 'Treatment of extra-intestinal E. coli infections should be guided by in-vitro susceptibility testing because of widespread ESBL-producing strains (p. 60).',
      },
    ],
    pearls: [
      'Fever + rigors + CVA tenderness = pyelonephritis, not cystitis (p. 58).',
      'E. coli: rose-pink lactose-fermenting colonies, IMViC ++-- (pp. 57-58).',
      'Guide therapy by susceptibility testing - ESBL strains are widespread (p. 60).',
    ],
    outcome: 'On susceptibility-guided therapy her fever settles over the next days; the follow-up culture is sterile and she completes an oral step-down course.',
    outcomeLost: 'Untreated, the infection progressed to septicemia with endotoxic shock - a recognized complication of E. coli infections.',
  },

  {
    id: 'typhoid',
    presentation: {
      // Faint rose-colored spots (rose spots) - small pink papules shown on the
      // proximal arms (documented site; the classic trunk sites are covered here).
      build: 'adult', ageYears: 19,
      signs: [{ t: 'rose-spots' }],
      inspection: ['Faint rose-colored spots (rose spots) on the upper arms - in this illness they classically appear on the trunk', 'Otherwise unremarkable skin'],
      focus: [-0.5, 1.1, 0],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-2',
    section: 'General Bacteriology II',
    contentStatus: 'book',
    title: 'A Week of Rising Fever',
    organism: 'Salmonella enterica serovar Typhi',
    family: 'Enterobacteriaceae',
    vignette: 'A 19-year-old student returns from a village trip with 6 days of fever climbing higher each evening, headache, malaise, a tender abdomen and constipation. His pulse is slower than expected for the fever. The spleen is palpable, and faint rose-colored spots appear on his abdomen.',
    source: `${BOOK}, printed pp. 62-67 (Salmonella, enteric fever, lab diagnosis by week, Widal test, treatment).`,
    vitalsInitial: { hr: 88, bpSys: 106, bpDia: 68, rr: 18, temp: 40.0, spo2: 98 },
    vitalsRecovered: { hr: 76, bpSys: 116, bpDia: 74, rr: 15, temp: 37.0, spo2: 99 },
    vitalsCritical: { hr: 120, bpSys: 86, bpDia: 50, rr: 26, temp: 40.5, spo2: 94 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Sustained climbing fever, headache, tender abdomen, constipation, splenomegaly and rose spots after travel - in Egypt. What syndrome fits?',
        options: [
          { id: 'a', text: 'Enteric (typhoid) fever - a generalized infection of the reticuloendothelial system and intestinal lymphoid tissue with bacteremia.', correct: true, feedback: 'Enteric fever is endemic in Egypt and caused by S. Typhi and S. Paratyphi A/B/C; typhoid is commoner and more severe.' },
          { id: 'b', text: 'Simple food poisoning that will pass in 24 hours.', feedback: 'A week of sustained fever with rose spots and splenomegaly is not self-limited food poisoning.' },
          { id: 'c', text: 'Acute appendicitis.', feedback: 'Appendicitis localizes to the right iliac fossa and does not cause rose spots or splenomegaly.' },
        ],
        explain: 'Transmission is faeco-oral via contaminated food or drinks; humans are the only reservoir - cases or carriers excreting the organism in feces or urine (pp. 64-65).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'He is in the FIRST week of fever. Which test is most likely to confirm the diagnosis now?',
        options: [
          { id: 'a', text: 'Blood culture (5-10 ml blood into bile-salt broth) - and bone marrow culture is always positive.', correct: true, feedback: 'During the first week, blood culture is the key specimen; bone marrow cultures are always positive. Stool, urine and serology come later.' },
          { id: 'b', text: 'Stool culture.', feedback: 'Stool culture becomes useful from the second week onwards, when the organism re-enters the intestine from the gall bladder.' },
          { id: 'c', text: 'Widal serology today, read as a single result.', feedback: 'A single early titer can be falsely negative in the first week; a rising (4-fold) titer is what counts.' },
        ],
        explain: 'First week: blood culture, bone marrow culture, clot culture. Second week onwards: stool and urine culture plus serology (p. 66).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'Culture grows pale lactose-NON-fermenting colonies on MacConkey; the isolate produces H2S and on TSI gives a black butt. Which identification fits?',
        options: [
          { id: 'a', text: 'Salmonella Typhi - lactose non-fermenter, H2S producer (black colonies on SS agar, blackening on TSI), confirmed by slide agglutination with specific antisera.', correct: true, feedback: 'Pale colonies on MacConkey/DCA, H2S production, and agglutination with specific antisera clinch it; S. Typhi produces acid only (no gas) from glucose.' },
          { id: 'b', text: 'Escherichia coli.', feedback: 'E. coli gives rose-pink lactose-FERMENTING colonies - the opposite picture.' },
          { id: 'c', text: 'Vibrio cholerae.', feedback: 'Vibrio is a curved oxidase-positive bacillus growing yellow on TCBS - and causes profuse watery diarrhoea, not this picture.' },
        ],
        explain: 'Salmonella: pale LNF colonies on MacConkey/DCA; SS agar detects H2S producers (black colonies); selenite/tetrathionate broth enrich stool isolates (p. 63).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the drug of choice, and what do you warn about?',
        options: [
          { id: 'a', text: 'Ciprofloxacin or a third-generation cephalosporin (ceftriaxone); warn about intestinal hemorrhage and perforation and about the carrier state.', correct: true, feedback: 'The textbook names fluoroquinolones or ceftriaxone as the drugs of choice (p. 67); complications include intestinal hemorrhage and perforation, and survivors may become chronic gall-bladder or urinary carriers.' },
          { id: 'b', text: 'Oral rehydration alone - antibiotics are never needed in typhoid.', feedback: 'Typhoid is a bacteremic systemic infection; without antibiotics it risks hemorrhage and perforation.' },
          { id: 'c', text: 'Vancomycin.', feedback: 'Vancomycin covers Gram-positives; Salmonella is a Gram-negative bacillus.' },
        ],
        explain: 'Chronic carriers of S. Typhi are treated with ampicillin or ciprofloxacin; the Widal test needs a 4-fold rising titer, or a single O and H titer ≥ 1/160 in endemic areas (pp. 66-67).',
      },
    ],
    pearls: [
      'Week 1 = blood culture; week 2+ = stool/urine culture and Widal serology (p. 66).',
      'In endemic Egypt, a single O and H titer ≥ 1/160 indicates recent infection (p. 67).',
      'Drug of choice: ciprofloxacin or ceftriaxone; watch for hemorrhage, perforation, carriers (p. 67).',
    ],
    outcome: 'On ceftriaxone the step-ladder fever gradually breaks over the following days. He completes treatment, avoids complications, and is told how carriers spread the disease through food handling.',
    outcomeLost: 'Without antibiotics the third week brought intestinal hemorrhage and perforation - the classic fatal complications of enteric fever.',
  },

  {
    id: 'cholera',
    presentation: {
      // Severe dehydration: sunken eyes, poor skin turgor (tenting), ashen skin.
      build: 'adult', skin: 'pale',
      signs: [{ t: 'sunken-eyes' }, { t: 'skin-tent', site: 'forearm-right' }],
      inspection: ['Sunken eyes with dark shadows', 'Pinched skin on the forearm stays tented (poor turgor)', 'Pale, ashen skin'],
      focus: [-0.83, 1.25, 0],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-2',
    section: 'General Bacteriology II',
    contentStatus: 'book',
    title: 'Rice-Water in the Camp',
    organism: 'Vibrio cholerae O1',
    family: 'Curved Gram-Negative Bacilli',
    vignette: 'In a crowded displacement camp after flooding, a man is carried in after hours of abrupt vomiting and massive watery diarrhoea resembling rice water with flecks of mucus. His eyes are sunken, his skin tents, and you cannot feel his radial pulse.',
    source: `${BOOK}, printed pp. 76-81 (Vibrios, V. cholerae, cholera toxin, diagnosis, treatment).`,
    vitalsInitial: { hr: 135, bpSys: 84, bpDia: 50, rr: 26, temp: 36.4, spo2: 95 },
    vitalsRecovered: { hr: 84, bpSys: 116, bpDia: 74, rr: 16, temp: 36.9, spo2: 99 },
    vitalsCritical: { hr: 148, bpSys: 70, bpDia: 40, rr: 32, temp: 36.0, spo2: 91 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Several liters of rice-water stool within hours, sunken eyes, loss of skin turgor, unmeasurable radial pulse. What kills this patient, and what is your immediate priority?',
        options: [
          { id: 'a', text: 'Hypovolemic shock from massive fluid and electrolyte loss - start aggressive fluid and electrolyte replacement immediately.', correct: true, feedback: 'Treatment of cholera consists essentially of replacing fluid and electrolytes, intravenously or orally. Rehydration is the life-saving step.' },
          { id: 'b', text: 'Toxin invasion of the blood - give an antitoxin first.', feedback: 'There is no cholera antitoxin; the toxin acts locally on intestinal epithelium and the killer is dehydration.' },
          { id: 'c', text: 'Bowel obstruction - prepare for emergency surgery.', feedback: 'Profuse painless watery diarrhoea is not obstruction.' },
        ],
        explain: 'The cholera toxin (5 B subunits + active A subunit) activates adenylate cyclase, raising cAMP and driving massive secretion of water and electrolytes into the lumen (p. 79).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'As the first suspected case in this area, full bacteriological diagnosis is needed for notification and control. How is the organism isolated from stool?',
        options: [
          { id: 'a', text: 'Enrich in alkaline peptone water (surface pellicle after 6-8 h), subculture on TCBS agar where V. cholerae gives yellow sucrose-fermenting colonies.', correct: true, feedback: 'Alkaline peptone water enrichment then TCBS (yellow colonies), confirmed by slide agglutination with anti-O1 and anti-O139 antisera.' },
          { id: 'b', text: 'Plate on blood agar and look for beta-hemolytic colonies.', feedback: 'Blood agar is not the selective path for vibrios; alkaline enrichment plus TCBS is.' },
          { id: 'c', text: 'Acidify the sample to pH 4 to select the organism.', feedback: 'Vibrios are destroyed by low pH and tolerate alkaline conditions - the opposite approach.' },
        ],
        explain: 'In an epidemic, a wet mount showing darting motility that is stopped by specific antibody can confirm secondary cases quickly (pp. 80-81).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'Microscopy shows Gram-negative curved (comma-shaped) rods with darting motility. The isolate is oxidase-positive and string-test positive. What is it?',
        options: [
          { id: 'a', text: 'Vibrio cholerae - serogroups O1 and O139 cause epidemic cholera.', correct: true, feedback: 'Curved oxidase-positive bacilli, string-test positive (vs Aeromonas), yellow on TCBS; O1/O139 cause epidemics, confirmed by anti-O1/O139 agglutination.' },
          { id: 'b', text: 'Shigella dysenteriae.', feedback: 'Shigella is a non-motile Enterobacterium causing bloody dysentery, not rice-water stools.' },
          { id: 'c', text: 'Pseudomonas aeruginosa.', feedback: 'Pseudomonas is a non-fermenter of moist environments producing green pigment - not a cause of rice-water diarrhoea.' },
        ],
        explain: 'O1 splits into serotypes (Ogawa, Inaba, Hikojima) and biotypes (classical vs El Tor); El Tor can produce a chronic carrier state (p. 78).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'Alongside the aggressive rehydration already running, what else is appropriate?',
        options: [
          { id: 'a', text: 'An antibiotic such as tetracycline or ciprofloxacin - adjuncts to, never replacements for, fluid replacement.', correct: true, feedback: 'Rehydration saves the life; tetracycline or ciprofloxacin are useful adjuncts. His pulse returns and the diarrhoea slows.' },
          { id: 'b', text: 'An anti-motility drug to stop the diarrhoea.', feedback: 'Stopping motility does not replace lost fluid and is not the textbook treatment - fluids are.' },
          { id: 'c', text: 'Cholera vaccination as acute treatment.', feedback: 'Vaccines (killed IM, live-attenuated oral, whole-cell/B-subunit oral) are prevention, not treatment of established disease.' },
        ],
        explain: 'Prevention: sanitation protecting water and food from fecal contamination; three vaccine types exist; tetracycline chemoprophylaxis for close contacts (p. 81).',
      },
    ],
    pearls: [
      'Cholera kills by dehydration - fluid and electrolyte replacement IS the treatment (p. 81).',
      'Alkaline peptone water -> TCBS (yellow colonies) -> anti-O1/O139 agglutination (p. 80).',
      'Cholera toxin: A subunit raises cAMP -> massive intestinal secretion (p. 79).',
    ],
    outcome: 'Liters of IV and oral rehydration reversed the shock. With ciprofloxacin the diarrhoea stopped, and camp water sanitation was escalated as a notified outbreak.',
    outcomeLost: 'Without rapid rehydration, hypovolemic shock progressed to irreversible organ failure - death from liters of fluid lost in hours.',
  },

  {
    id: 'pseudomonas-burn',
    presentation: {
      // Burn wound with blue-green discharge; spiking fever.
      build: 'adult', ageYears: 40, skin: 'flushed',
      signs: [{ t: 'burn-blue-green', site: 'forearm-right' }],
      inspection: ['Burn wound on the right forearm with blue-green discharge', 'Flushed with spiking fever'],
      focus: [-0.28, 1.0, -0.30],
    },
    // Acute/time-critical case: delays and errors worsen the patient's condition (game mechanic).
    deterioratesOnError: true,
    sectionId: 'bacteriology-2',
    section: 'General Bacteriology II',
    contentStatus: 'book',
    title: 'The Green Burn Wound',
    organism: 'Pseudomonas aeruginosa',
    family: 'Non-Fermentative Gram-Negative Bacilli',
    vignette: 'A 40-year-old man is on the burns unit 5 days after a house fire. His burn wound now shows a blue-green discharge with a sweet grape-like odor, and he has spiking fevers with chills.',
    source: `${BOOK}, printed pp. 87-89 (P. aeruginosa characters, diseases, lab diagnosis, resistance).`,
    vitalsInitial: { hr: 118, bpSys: 104, bpDia: 64, rr: 22, temp: 39.4, spo2: 96 },
    vitalsRecovered: { hr: 80, bpSys: 118, bpDia: 76, rr: 16, temp: 37.0, spo2: 99 },
    vitalsCritical: { hr: 134, bpSys: 84, bpDia: 50, rr: 28, temp: 40.0, spo2: 92 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'A burn wound with greenish-blue discharge, grape-like odor and new spiking fevers. Which organism should you suspect immediately?',
        options: [
          { id: 'a', text: 'Pseudomonas aeruginosa - the classic colonizer of burns that produces green diffusible exopigments.', correct: true, feedback: 'Green exopigment and grape-like (fruity) odor on a burn are near-pathognomonic for P. aeruginosa, which persists in hospitals and resists disinfectants.' },
          { id: 'b', text: 'Staphylococcus aureus.', feedback: 'Staph wound infections produce pus without green pigment or fruity odor.' },
          { id: 'c', text: 'Clostridium perfringens.', feedback: 'Gas gangrene brings crepitus and tissue gas - not a green, fruity-smelling discharge.' },
        ],
        explain: 'P. aeruginosa prefers moist environments, grows even in tap water with trace nutrients, and resists disinfectants - favoring persistence in the hospital environment (p. 87).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Pus from the wound is cultured. Which profile identifies P. aeruginosa?',
        options: [
          { id: 'a', text: 'Green pigment on nutrient agar, pale lactose-NON-fermenting colonies on MacConkey, oxidase positive, alkaline/alkaline (red/red) TSI, grape-like odor.', correct: true, feedback: 'This is the textbook identification: pigment, non-fermenter pale colonies, oxidase positive, red/red TSI - plus complete hemolysis on blood agar.' },
          { id: 'b', text: 'Rose-pink lactose-fermenting colonies on MacConkey with IMViC ++--.', feedback: 'That is E. coli - a fermenter, the opposite biochemical behavior.' },
          { id: 'c', text: 'Yellow sucrose-fermenting colonies on TCBS agar.', feedback: 'TCBS with yellow colonies points to Vibrio cholerae.' },
        ],
        explain: 'Specimen is pus (possibly greenish-blue); colonies are identified by pigment production, Gram stain and biochemical reactions (pp. 87-88).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'Which of its features explains why Pseudomonas is so hard to eradicate from wounds and equipment?',
        options: [
          { id: 'a', text: 'Biofilm formation that shields it from antibodies and phagocytes, plus intrinsic resistance to many antibiotics and disinfectants.', correct: true, feedback: 'Biofilm lets the organism live away from antibodies and phagocytes; combined with broad antibiotic resistance, eradication is difficult.' },
          { id: 'b', text: 'Spore formation that survives boiling.', feedback: 'Pseudomonas does not form spores; its persistence comes from biofilm and resistance.' },
          { id: 'c', text: 'It is an obligate intracellular organism invisible to immunity.', feedback: 'P. aeruginosa is an extracellular aerobe; its defenses are biofilm, toxins and enzymes.' },
        ],
        explain: 'Other virulence factors: pili, exotoxin A (acts like diphtheria toxin), proteases and elastases, and endotoxin (p. 88).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct approach to antibiotic therapy?',
        options: [
          { id: 'a', text: 'P. aeruginosa is resistant to many antibiotics - treat only after antibiotic susceptibility testing, with meticulous wound care.', correct: true, feedback: 'Susceptibility-guided therapy plus debridement and wound care controls the sepsis; blind empiricism with a random antibiotic often fails.' },
          { id: 'b', text: 'Any first-generation cephalosporin will do.', feedback: 'Pseudomonas is intrinsically resistant to many common antibiotics - guessing wastes critical time.' },
          { id: 'c', text: 'No antibiotics - the green pigment is harmless.', feedback: 'Burn wound sepsis with spiking fevers is dangerous; the pigment marks real invasive infection.' },
        ],
        explain: 'Other diseases: UTI, respiratory infections (intubation, cystic fibrosis), wound infections especially burns, swimmer\'s ear, contact-lens eye infections (p. 88).',
      },
    ],
    pearls: [
      'Green exopigment + grape-like odor + burn wound = Pseudomonas (p. 87).',
      'Non-fermenter: pale colonies on MacConkey, red/red TSI, oxidase positive (p. 87).',
      'Never treat blindly - susceptibility testing first; biofilm blocks immunity (pp. 88-89).',
    ],
    outcome: 'With susceptibility-guided antibiotics and surgical wound care the fevers settle and the graft takes. The unit reviews its water and disinfectant protocols.',
    outcomeLost: 'The untreated burn sepsis escalated to septic shock - a lethal turn for a colonizer that resists casual antibiotics.',
  },

  {
    id: 'tuberculosis',
    presentation: {
      // Marked weight loss (cachexia), pale skin, sweating (night sweats).
      build: 'adult', ageYears: 45, skin: 'pale', cachexia: true,
      signs: [{ t: 'sweat' }],
      inspection: ['Marked weight loss - thin arms and narrow shoulders', 'Pale skin with sweat on the forehead'],
      focus: [-0.32, 1.15, 0],
    },
    // Localized/chronic case: a wrong choice costs a heart but does not crash the patient.
    deterioratesOnError: false,
    sectionId: 'bacteriology-2',
    section: 'General Bacteriology II',
    contentStatus: 'book',
    title: 'Three Months of Cough',
    organism: 'Mycobacterium tuberculosis',
    family: 'Mycobacteria',
    vignette: 'A 45-year-old man presents with 3 months of persistent cough now producing blood-streaked sputum, drenching night sweats, evening fever and marked weight loss. He shares a small room with four family members.',
    source: `${BOOK}, printed pp. 101-109 (Mycobacterium, TB pathogenesis, lab diagnosis, treatment).`,
    vitalsInitial: { hr: 100, bpSys: 110, bpDia: 70, rr: 22, temp: 38.4, spo2: 94 },
    vitalsRecovered: { hr: 76, bpSys: 118, bpDia: 76, rr: 15, temp: 36.9, spo2: 98 },
    vitalsCritical: { hr: 118, bpSys: 96, bpDia: 60, rr: 28, temp: 39.4, spo2: 89 },
    stages: [
      {
        id: 'assessment', hotspot: 'patient',
        prompt: 'Chronic cough with bloody sputum, night sweats, evening fever and weight loss. What is the most likely diagnosis, and how is it transmitted to his family?',
        options: [
          { id: 'a', text: 'Pulmonary tuberculosis - transmitted by airborne droplet nuclei from a patient with open pulmonary TB.', correct: true, feedback: 'Aerosol (airborne) infection from open pulmonary TB is the main route; his crowded room puts all four family members at risk.' },
          { id: 'b', text: 'Simple chronic bronchitis - no infection risk to anyone.', feedback: 'Hemoptysis, night sweats and weight loss are not simple bronchitis, and TB is infectious.' },
          { id: 'c', text: 'Lung cancer - order palliative care only.', feedback: 'Cancer is a differential, but the infectious picture must be worked up first - and it is treatable.' },
        ],
        explain: 'Symptoms of TB disease: malaise, fatigue, night sweats, fever, persistent cough and possibly bloody sputum; reactivation favors the lung apex (p. 104).',
      },
      {
        id: 'investigations', hotspot: 'monitor',
        prompt: 'Which sputum examination detects the organism directly, and what does it look like?',
        options: [
          { id: 'a', text: 'Ziehl-Neelsen staining of a sputum smear: acid-fast bacilli appear pink in a blue background; auramine-rhodamine makes them fluoresce orange-yellow.', correct: true, feedback: 'Their lipid-rich wall resists Gram stains but retains acid-fast dyes. GeneXpert MTB/RIF can detect TB DNA and rifampicin resistance the same day.' },
          { id: 'b', text: 'Gram stain showing Gram-positive cocci in clusters.', feedback: 'Mycobacteria do not take up Gram stain usefully - acid-fast staining is the method.' },
          { id: 'c', text: 'Overnight culture on blood agar.', feedback: 'M. tuberculosis grows slowly (2-8 weeks) on Lowenstein-Jensen or Middlebrook media, not overnight on blood agar.' },
        ],
        explain: 'Sputum is liquefied (NALC), decontaminated (4% NaOH) and concentrated before smear and culture; fluid systems (MGIT, BACTEC) detect growth in 4-14 days (pp. 105-106).',
      },
      {
        id: 'diagnosis', hotspot: 'monitor',
        prompt: 'His tuberculin skin test (0.1 ml PPD intradermal) is read after 48-72 h. How is it read and what does a positive result prove?',
        options: [
          { id: 'a', text: 'Measure the diameter of INDURATION (not erythema); a positive test indicates previous infection but cannot by itself distinguish latent infection from active disease.', correct: true, feedback: 'TST detects delayed hypersensitivity from prior exposure; thresholds vary by risk (≥5 mm in HIV/recent contacts, ≥10 mm in healthcare workers/diabetes, ≥15 mm in healthy people). Sputum smear and culture define the case.' },
          { id: 'b', text: 'Measure the redness at 20 minutes; any red area means active TB.', feedback: 'The result is read at 48-72 h by palpating induration, and positivity does not equal active disease.' },
          { id: 'c', text: 'A negative test in a sick patient rules out TB completely.', feedback: 'False negatives occur with anergy (severe TB, HIV) and in the first 4-6 weeks after infection.' },
        ],
        explain: 'Latent infection vs disease: both are tuberculin-positive, but only disease has symptoms and positive sputum smears/cultures - and only open disease is infectious (p. 104).',
      },
      {
        id: 'treatment', hotspot: 'iv',
        prompt: 'What is the correct treatment strategy for open pulmonary TB?',
        options: [
          { id: 'a', text: 'Combination of 4 first-line drugs (isoniazid, rifampin, pyrazinamide, ethambutol) for at least 6 months, ideally under DOTS directly observed therapy.', correct: true, feedback: 'Combination prolonged therapy prevents resistance; sputum becomes non-infectious within 2-3 weeks of effective treatment. His family needs contact screening.' },
          { id: 'b', text: 'A single antibiotic for 7 days.', feedback: 'Monotherapy for days breeds drug-resistant mutants - TB needs months of combination therapy.' },
          { id: 'c', text: 'No treatment while he feels stable.', feedback: 'Open pulmonary TB is infectious and progressive; delaying treatment harms him and his household.' },
        ],
        explain: 'First-line drugs: isoniazid (INH), rifampin, pyrazinamide, ethambutol, streptomycin; non-compliance is why WHO recommends DOTS (pp. 108-109).',
      },
    ],
    pearls: [
      'Night sweats + evening fever + bloody sputum + weight loss = pulmonary TB workup (p. 104).',
      'AFB: pink in blue on Ziehl-Neelsen; GeneXpert gives same-day DNA + rifampicin resistance (p. 105).',
      '4 drugs, ≥6 months, DOTS for compliance; sputum non-infectious in 2-3 weeks (pp. 108-109).',
    ],
    outcome: 'On 4-drug therapy under DOTS, his sputum becomes non-infectious after the first weeks of effective treatment (the textbook notes about 2-3 weeks, p. 108), the night sweats fade, and he regains weight. His family is screened with tuberculin testing.',
    outcomeLost: 'Untreated open TB progressed to bilateral lung destruction and spread to the meninges - while infecting his whole household.',
  },
)



CASES.push(
{
  id: 'ehec-hus',
  presentation: {
    // Afebrile, crampy, dehydrated child after bloody diarrhoea (EHEC classically spares fever).
    build: 'child', ageYears: 4, skin: 'pale', posture: 'guarding-abdomen',
    signs: [],
    inspection: ['Pale, tired child clutching his abdomen', 'Dry mucous membranes', 'No high fever'],
    focus: [0, 0.9, 0],
  },
  // Wrong choices cost a heart and teach risk; they do not force a crash.
  deterioratesOnError: false,
  sectionId: 'bacteriology-2',
  section: 'General Bacteriology II',
  contentStatus: 'book',
  title: 'Bloody Diarrhoea After a Barbecue',
  organism: 'Enterohemorrhagic Escherichia coli (EHEC) O157:H7',
  family: 'Enterobacteriaceae',
  vignette: 'A 4-year-old boy develops crampy abdominal pain and watery diarrhoea 3 days after eating undercooked ground beef at a family barbecue. Over 48 hours the stools become grossly bloody. He has no high fever, is drinking poorly, and his mother notes he has passed little urine today.',
  source: `${BOOK}, printed pp. 56-60 (E. coli characters, diarrhoeagenic groups incl. EHEC, lab diagnosis) and Table 1.6 (EHEC O157:H7, verotoxin, HUS). Management aligned with current CDC STEC guidance.`,
  vitalsInitial: { hr: 128, bpSys: 95, bpDia: 60, rr: 24, temp: 37.4, spo2: 99 },
  vitalsRecovered: { hr: 104, bpSys: 100, bpDia: 65, rr: 20, temp: 37.2, spo2: 99 },
  vitalsCritical: { hr: 150, bpSys: 74, bpDia: 46, rr: 32, temp: 37.8, spo2: 97 },
  stages: [
    {
      id: 'assessment', hotspot: 'patient',
      prompt: 'Bloody diarrhoea in a child points to several causes. Which feature here most specifically raises suspicion of Shiga toxin-producing E. coli (STEC/EHEC) rather than invasive dysentery?',
      options: [
        { id: 'a', text: 'Grossly bloody diarrhoea with cramping but little or no fever, starting 3-4 days after a high-risk food (undercooked ground beef).', correct: true, feedback: 'This is the classic STEC syndrome: bloody diarrhoea that typically spares fever, after a 3-4 day incubation. Shigella and other invasive causes usually bring high fever and toxicity.' },
        { id: 'b', text: 'The presence of abdominal cramping.', feedback: 'Cramping is common to nearly all infectious diarrhoea and does not separate STEC from other causes.' },
        { id: 'c', text: 'The child\'s age alone.', feedback: 'Children under 5 do carry the highest STEC incidence and the highest risk of progression to HUS (about 12.9% in one series) - but it is the afebrile bloody picture plus exposure that raises the suspicion.' },
      ],
      explain: 'EHEC (verotoxin/Shiga-toxin producing E. coli such as O157:H7) causes hemorrhagic colitis and can be complicated by hemolytic uremic syndrome, which the textbook notes is potentially fatal (Table 1.6, pp. 56-60).',
    },
    {
      id: 'investigations', hotspot: 'monitor',
      prompt: 'Which laboratory workup both confirms STEC and watches for its most dangerous complication?',
      options: [
        { id: 'a', text: 'Stool culture on sorbitol-MacConkey agar plus a Shiga toxin (stx) assay, and baseline CBC with creatinine and electrolytes.', correct: true, feedback: 'O157:H7 does not ferment sorbitol (pale colonies on sorbitol-MacConkey); toxin or stx-gene testing also catches non-O157 STEC. CDC advises culturing for O157 AND assaying Shiga toxin, and sending isolates to a public health lab. CBC/creatinine watch for HUS: hemolysis, falling platelets, kidney injury.' },
        { id: 'b', text: 'Blood cultures, because this infection commonly invades the bloodstream.', feedback: 'EHEC is non-invasive; bacteremia is rare. The organism and its toxin are found in stool.' },
        { id: 'c', text: 'Stool ova and parasite examination.', feedback: 'Parasites do not explain acute afebrile bloody diarrhoea after undercooked beef; the test that changes management is bacterial culture plus toxin detection.' },
      ],
      explain: 'The textbook lists slide agglutination, ELISA and PCR for toxin/verotoxin detection in E. coli diarrhoea (p. 60); current guidance adds sorbitol-MacConkey screening for O157 and direct Shiga-toxin assays for non-O157 strains.',
    },
    {
      id: 'diagnosis', hotspot: 'monitor',
      prompt: 'Stool grows pale (non-sorbitol-fermenting) colonies on sorbitol-MacConkey, and the Shiga toxin 2 assay is positive. What is the organism?',
      options: [
        { id: 'a', text: 'Enterohemorrhagic E. coli O157:H7 - a Shiga toxin (verotoxin) producer.', correct: true, feedback: 'Non-sorbitol-fermenting colonies plus Stx positivity identify EHEC O157:H7. Its toxin inhibits protein synthesis in endothelial cells (60S ribosomal inactivation), injuring kidney microvasculature - the mechanism behind HUS.' },
        { id: 'b', text: 'Shigella dysenteriae.', feedback: 'Shigella also makes Shiga toxin but is a lactose/sorbitol non-fermenter with a different identification profile, and dysentery with high fever is typical. The sorbitol-MacConkey screen and exposure fit EHEC O157:H7.' },
        { id: 'c', text: 'Salmonella Enteritidis.', feedback: 'Salmonella gastroenteritis is usually inflammatory with fever, and does not produce Shiga toxin.' },
      ],
      explain: 'The textbook describes EHEC verotoxin (Shiga-like toxin) damaging colonic and renal endothelium, with HUS as the feared systemic complication (Table 1.6).',
    },
    {
      id: 'treatment', hotspot: 'iv',
      prompt: 'The key management decision. Which approach is correct for suspected or confirmed STEC infection?',
      options: [
        { id: 'a', text: 'Prompt isotonic IV rehydration, then frequent clinical reassessment - urine output, CBC and creatinine monitored and fluids adjusted accordingly; avoid antibiotics and antimotility drugs.', correct: true, feedback: 'Supportive care is the treatment. Evidence in children with O157 infection suggests early IV fluids (within the first 4 days of diarrhoea) may decrease the risk of renal failure - a risk reduction, not a guarantee. With good supportive care most patients, especially children, recover completely; he is monitored for falling platelets and rising creatinine over the next week. Fluid plans are individualized - this scenario deliberately prescribes no doses.' },
        { id: 'b', text: 'Start antibiotics (e.g. a beta-lactam or ciprofloxacin) to shorten the illness and prevent complications.', feedback: 'In a syndrome suggesting STEC, antimicrobials - beta-lactams in particular - may INCREASE the risk of hemolytic uremic syndrome, so current guidance avoids them. This raises risk; it does not make HUS certain, and that uncertainty is exactly why prevention-minded hydration and monitoring matter.' },
        { id: 'c', text: 'Give loperamide to stop the bloody diarrhoea.', feedback: 'Antimotility agents should be avoided in bloody diarrhoea and suspected STEC: they may increase the risk of complications including toxic megacolon, HUS and neurologic complications.' },
      ],
      consequence3d: {
        a: {
          ivRunning: true, tone: 'supportive',
          title: 'Branch A: prompt IV fluids + close monitoring',
          caption: 'Isotonic IV rehydration begins (running drip shown on the stand). Evidence in children with O157 infection suggests early IV fluids within the first 4 days of diarrhoea may DECREASE the risk of renal failure - a risk reduction, not a guarantee of recovery.',
          monitoring: 'Clinical monitoring over the next week: urine output, CBC for hemolysis and platelets, creatinine and electrolytes, with fluids adjusted to what those show.',
          trendLabel: 'Illustrative possible course with good supportive care - not a prediction, no numeric scale',
          series: [
            { name: 'Urine output', dir: 'up', good: true },
            { name: 'Platelets', dir: 'flat', good: true },
            { name: 'Creatinine', dir: 'flat', good: true },
          ],
        },
        b: {
          ivRunning: false, tone: 'risk',
          title: 'Branch B: antibiotics given',
          caption: 'Notice what does NOT happen: no new sign appears on the patient. HUS is recognized through clinical assessment and laboratory evaluation - the triad of hemolytic anemia, thrombocytopenia and acute kidney injury - which is exactly why monitoring matters. In a syndrome suggesting STEC, antimicrobials - beta-lactams in particular - may INCREASE the risk of HUS. Increased risk is not certainty: this patient may still recover, and close monitoring becomes even more important.',
          monitoring: 'After antibiotics, monitor the HUS triad even more closely over the coming days: hemoglobin and blood film for hemolysis, platelet count for thrombocytopenia, creatinine and urine output for acute kidney injury.',
          trendLabel: 'One hypothetical course if HUS develops - illustrative, not a prediction, no numeric scale',
          series: [
            { name: 'Platelets', dir: 'down', good: false },
            { name: 'Creatinine', dir: 'up', good: false },
            { name: 'Urine output', dir: 'down', good: false },
          ],
        },
        c: {
          ivRunning: false, tone: 'risk',
          title: 'Branch C: antimotility agent given',
          caption: 'Again, no visible sign warns you: antimotility agents in suspected STEC may increase the risk of complications including toxic megacolon and HUS - a raised risk, not a certainty. Complications would surface first in clinical assessment and laboratory monitoring, not on the skin or in the vitals display.',
          monitoring: 'After an antimotility agent, watch for worsening abdominal distension and falling urine output on examination, and track the laboratory triad closely: hemolysis markers, platelets and creatinine.',
          trendLabel: 'One hypothetical course if complications develop - illustrative, not a prediction, no numeric scale',
          series: [
            { name: 'Platelets', dir: 'down', good: false },
            { name: 'Creatinine', dir: 'up', good: false },
            { name: 'Urine output', dir: 'down', good: false },
          ],
        },
      },
      explain: 'Teaching point (the "grease fire"): with STEC the reflex to "treat the infection" can harm. Antibiotics and antimotility drugs each raise the risk of the very complication you fear, while early fluids lower renal risk. Most children recover fully with supportive care.',
    },
  ],
  // FIX(j): this case shipped with no pearls, so the win screen's teaching list rendered
  // empty for it while every other case had three. Content below is standard STEC/HUS
  // teaching aligned with the cited pages and CDC STEC guidance - flagged for clinician review.
  pearls: [
    'Bloody diarrhoea with little fever after undercooked beef = suspect STEC (EHEC O157:H7) and ask about urine output (pp. 56-60, Table 1.6).',
    'Verotoxin (Shiga-like toxin) damages endothelium; the HUS triad is anemia + thrombocytopenia + acute kidney injury (Table 1.6).',
    'Antibiotics and antimotility agents may increase HUS risk; management is supportive - early IV fluids with close platelet and renal monitoring.',
  ],
  outcome: 'With aggressive IV hydration and close monitoring of his platelet count and kidney function, he recovers over the following week without developing HUS - the likely course with good supportive care, especially in children, though not a certainty for every patient.',
  outcomeLost: 'Definitive care was delayed and the illness progressed. Over the next days his platelets fell, his urine output dropped and his creatinine climbed - hemolytic uremic syndrome, a possible (not inevitable) outcome of EHEC infection that avoidable delays make more likely.',
}
)

// Replace the earlier pending-slot definitions if present (keep roster ids stable).
const IDS = new Set(CASES.map(c => c.id))
for (let i = CASES.length - 1; i >= 0; i--) {
  if (CASES[i].contentStatus === 'pending' && IDS.has(CASES[i].id)) {
    // remove pending duplicates of real cases
    const firstIdx = CASES.findIndex(c => c.id === CASES[i].id)
    if (firstIdx !== i) CASES.splice(i, 1)
  }
}

// Quantaray general bacteriology decision trees (30 scenarios from the student's PDF).
// Appended after the built-in cases so existing ids and progress records stay stable.
CASES.push(...QUANTARAY_CASES)

export function getCase(id) { return CASES.find(c => c.id === id) }

