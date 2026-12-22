// Quantaray general bacteriology scenarios 21-25, authored as playable decision trees.
import { assemble } from './assemble.js'

const specs = [
  {
    n: 21,
    id: 'q21-leprosy-mdt',
    title: 'Numb Patches and a Heavy Face',
    organism: 'Mycobacterium leprae (lepromatous leprosy)',
    family: 'Mycobacteria',
    vignette: 'A 45-year-old man has many symmetric pale patches on the trunk and limbs that he cannot feel when touched with cotton wool, thickened nerves at both elbows, and nodules across the face that have thickened his skin folds. He has had this for two years.',
    locator: 'Phase 1 (symmetric anaesthetic macules, leonine facies), Phase 2 (skin biopsy, acid-fast bacilli, skin-slit smear), Phase 4 (multidrug therapy).',
    v: { hr: 84, bpSys: 122, bpDia: 78, rr: 16, temp: 36.9, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 45, skin: 'pale',
      signs: [{ t: 'lymph-nodes' }],
      inspection: ['Widespread pale patches on the trunk and limbs', 'Thickened skin folds over the brow and cheeks'],
      focus: [0, 1.05, 0.2],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Patches that do not feel touch, with thickened nerves. What does that combination tell you?',
        c: ['A chronic infection of skin and peripheral nerves is present: examine sensation and nerve thickening properly and take skin slit smears or a biopsy before treating.', 'Anaesthesia is the sign that separates this acid-fast infection from an ordinary dermatosis, and the diagnosis is confirmed from tissue.'],
        w: [
          ['Treat as contact dermatitis with a topical steroid.', 'A sensory deficit and thickened nerves cannot be produced by contact dermatitis.'],
          ['Reassure: loss of sensation in the skin is normal with age.', 'Patchy anaesthesia in a young man is pathological and needs investigation.'],
        ],
        ex: 'Leprosy is a chronic infection of skin and peripheral nerves by M. leprae, causing hypopigmented anaesthetic macules and nerve thickening, spread by prolonged close contact via nasal droplets (Quantaray scenario 21).',
      },
      {
        q: 'Which findings on skin biopsy fit the multibacillary rather than the paucibacillary form?',
        c: ['Abundant acid-fast bacilli inside histiocytes, a negative skin test, many symmetrical lesions with a high bacterial load.', 'The multibacillary form reflects deficient cell-mediated immunity: more bacilli, more lesions, a negative skin test; the paucibacillary form shows few bacilli and a positive skin test.'],
        w: [
          ['A single lesion with no bacilli on smear and a strongly positive skin test.', 'That is the paucibacillary pole, driven by a strong cellular response, and is the opposite of this picture.'],
          ['Branching Gram-positive filaments with clubbed ends on culture.', 'That describes Actinomyces filaments, a different organism.'],
        ],
        ex: 'The spectrum of this chronic nerve and skin infection runs from the paucibacillary form (few bacilli, positive skin test, strong Th1 response) to the multibacillary form (many bacilli, negative skin test, poor cellular immunity, leonine facies); the organism has never been grown on artificial media (Quantaray scenario 21).',
      },
      {
        q: 'The smears are teeming with acid-fast bacilli. Which reaction must you anticipate during treatment?',
        c: ['A lepra reaction: painful new lesions, nerve pain and swelling, or systemic fever, which needs prompt anti-inflammatory management and specialist input.', 'Treatment releases antigen and provokes reactions that threaten nerve function; recognising them early is what prevents permanent deformity.'],
        w: [
          ['Immune reconstitution is impossible because this is not a chronic infection.', 'Leprosy is chronic and reactions are recognised, common events during therapy.'],
          ['Nothing: nerve damage is fixed before treatment starts.', 'Nerve damage can progress during unchecked reactions; it is not fixed.'],
        ],
        ex: 'Lepra reactions (type 1 reversal and type 2 erythema nodosum leprosum) are important during multidrug therapy and threaten nerve function; they are managed with anti-inflammatory therapy while continuing treatment (Quantaray scenario 21).',
      },
      {
        q: 'Which treatment plan is correct for multibacillary disease?',
        c: ['Multidrug therapy with rifampicin, dapsone and clofazimine, continued for the full multibacillary course (at least 12 months), with disability assessment and contact tracing.', 'Three drugs prevent resistance to any single agent, and the course length reflects the very slow multiplication of the organism.'],
        w: [
          ['Dapsone alone for one month.', 'Single-agent short therapy is the classic route to dapsone resistance and relapse.'],
          ['Fluconazole for two weeks, since this is fungal.', 'The organism is a mycobacterium; antifungal therapy has no effect.'],
        ],
        ex: 'Multibacillary leprosy: multidrug therapy with rifampicin, dapsone and clofazimine for at least 12 months (paucibacillary disease uses rifampicin and dapsone), plus nerve-function monitoring and contact screening. Excerpted regimen; national programmes govern duration (Quantaray scenario 21).',
      },
    ],
    pearls: [
      'A pale patch that cannot feel touch: examine sensation and nerves before you treat skin (Quantaray scenario 21).',
      'Lepromatous disease is multibacillary with a negative lepromin test; tuberculoid is paucibacillary and lepromin-positive (Quantaray scenario 21).',
      'Multidrug therapy: rifampicin, dapsone and clofazimine, with recognition of lepra reactions to protect nerve function (Quantaray scenario 21).',
    ],
    outcome: 'Multidrug therapy is started, the nodular lesions flatten over months, sensation is documented at each visit and his nerve function is reassessed for foot protection. Household contacts are screened for two years.',
    outcomeLost: 'Single-agent treatment was inadequate; he relapsed and developed further nerve swelling during a reaction, with permanent sensory loss in the hands.',
  },
  {
    n: 22,
    id: 'q22-mycoplasma-walking-pneumonia',
    title: 'A Dry Cough That Will Not Leave',
    organism: 'Mycoplasma pneumoniae',
    family: 'Mycoplasmas (no cell wall)',
    vignette: 'A 19-year-old student has ten days of a dry hacking cough, low-grade fever at 38.1 C, headache and general fatigue. He is sitting reading his phone, not distressed. The chest film shows patchy bilateral infiltrates that look far worse than he does.',
    locator: 'Phase 1 (walking pneumonia in a young adult), Phase 2 (cold agglutinins, no cell wall), Phase 4 (macrolide or tetracycline).',
    v: { hr: 96, bpSys: 118, bpDia: 72, rr: 22, temp: 38.1, spo2: 96 },
    presentation: {
      build: 'adult', ageYears: 19, skin: 'flushed',
      signs: [],
      inspection: ['Young adult looking mildly unwell but comfortable', 'Flushed cheeks and a dry cough'],
      focus: [0, 1.05, 0.15],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Patchy infiltrates on the film but a student who feels well enough to sit. What does that discrepancy suggest?',
        c: ['An atypical pneumonia: the radiographic findings are more striking than the examination, the cough is dry and insidious, and extrapulmonary symptoms such as headache are common.', 'Atypical organisms give exactly this mismatch, so the assessment should consider them rather than assuming a bacterial chest infection.'],
        w: [
          ['That the chest film is wrong and the patient needs no follow-up.', 'Dismissing the film in a patient with ten days of symptoms delays appropriate treatment.'],
          ['That a lobar bacterial pneumonia is progressing rapidly.', 'Lobar pneumonia in an unwell patient has focal signs and a high white count, unlike this picture.'],
        ],
        ex: 'Mycoplasma pneumoniae causes atypical walking pneumonia: insidious dry cough, low fever, headache, and bilateral patchy infiltrates more severe than the examination suggests (Quantaray scenario 22).',
      },
      {
        q: 'Which single fact about the organism explains why beta-lactams fail?',
        c: ['It has no peptidoglycan cell wall, only a sterol-containing membrane, so cell-wall active antibiotics have no target.', 'No wall means no PBP target, which is why penicillins and cephalosporins fail and inhibitors of protein synthesis are used instead.'],
        w: [
          ['It has a very thick capsule that repels beta-lactams.', 'The capsule is not why beta-lactams fail; the absence of peptidoglycan is.'],
          ['It is an obligate anaerobe and cannot be cultured or treated.', 'The suspected agent grows on special media and responds to macrolides and tetracyclines.'],
        ],
        ex: 'Mycoplasma is the smallest free-living organism, lacks a cell wall, has a single membrane containing sterols, and is intrinsically resistant to all beta-lactams (Quantaray scenario 22).',
      },
      {
        q: 'Which supportive test is classically described?',
        c: ['A positive cold agglutinin test: IgM autoantibodies that agglutinate group O red cells at 4 C.', 'Cold agglutinins are IgM antibodies that bind red cells in cold and disappear with recovery; they are a classic but non-specific clue.'],
        w: [
          ['A positive Ziehl-Neelsen smear.', 'Acid-fast staining investigates mycobacteria, not mycoplasma.'],
          ['Growth on buffered charcoal yeast extract agar.', 'That medium is for Legionella; mycoplasma needs specialised culture not used for routine diagnosis.'],
        ],
        ex: 'Cold agglutinins (IgM) appear in many cases of mycoplasma pneumonia and fade with recovery; PCR and serology are used in current practice (Quantaray scenario 22).',
      },
      {
        q: 'What is the correct treatment?',
        c: ['A macrolide such as azithromycin or a tetracycline such as doxycycline, with supportive care, in a patient with no wall for beta-lactams to act on.', 'Protein-synthesis inhibitors cover the organism; a beta-lactam cannot work against an organism without peptidoglycan.'],
        w: [
          ['Amoxicillin for seven days.', 'There is no cell wall for amoxicillin to attack, so it has no effect.'],
          ['Ceftriaxone intravenously in hospital.', 'A cephalosporin also targets the absent cell wall and admission is not needed at this severity.'],
        ],
        ex: 'Treat mycoplasma pneumonia with a macrolide or tetracycline; beta-lactams are useless. Excerpted regimen; local guidance and resistance patterns differ (Quantaray scenario 22).',
      },
    ],
    pearls: [
      'Radiograph worse than the patient with a dry cough: atypical pneumonia, and the patient may not look ill (Quantaray scenario 22).',
      'No cell wall means no beta-lactam target: use a macrolide or tetracycline (Quantaray scenario 22).',
      'Cold agglutinins are the classic clue; they fade as the patient recovers (Quantaray scenario 22).',
    ],
    outcome: 'The cough loosens and settles over ten days, the fever subsides in three days and no complications develop. A repeat film at follow-up shows the patchy changes clearing.',
    outcomeLost: 'Beta-lactams were used and the illness dragged on for weeks, with a small pleural effusion and a longer period of fatigue.',
  },
  {
    n: 23,
    id: 'q23-chlamydia-ngu-pid',
    title: 'Pelvic Pain and Bleeding After Sex',
    organism: 'Chlamydia trachomatis (serotypes D to K)',
    family: 'Chlamydiae',
    vignette: 'A 23-year-old woman has several weeks of burning on urination, a clear to mucopurulent cervical discharge, lower pelvic pain and bleeding after intercourse. She is afebrile with a tender lower abdomen and no rash.',
    locator: 'Phase 1 (cervicitis and pelvic inflammatory disease), Phase 2 (inclusions on Giemsa, NAAT, elementary and reticulate bodies), Phase 4 (dual coverage).',
    v: { hr: 96, bpSys: 118, bpDia: 74, rr: 18, temp: 37.6, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 23, skin: 'flushed',
      signs: [],
      posture: 'guarding-abdomen',
      inspection: ['Patient sitting with a hand low on the abdomen', 'Slight flush, no rash'],
      focus: [0, 0.95, 0.15],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Pelvic pain, discharge and post-coital bleeding. What is the first step?',
        c: ['Assess for pelvic inflammatory disease including a speculum and bimanual examination, take endocervical and urine nucleic acid amplification samples, and offer HIV and other STI testing.', 'The diagnosis is clinical plus microbiological, and the examination guides severity; testing for coinfection changes the treatment.'],
        w: [
          ['Reassure and give an antifungal pessary.', 'A fungal cause does not explain pelvic tenderness and post-coital bleeding; the treatment misses the diagnosis.'],
          ['Arrange an abdominal CT and no genital examination.', 'Imaging without a genital examination skips the assessment that establishes pelvic inflammatory disease.'],
        ],
        ex: 'Serotypes D to K cause non-specific urethritis, cervicitis and pelvic inflammatory disease; many infections are silent and ascend to cause tubal damage (Quantaray scenario 23).',
      },
      {
        q: 'Which microbiological finding is described for this organism?',
        c: ['Obligate intracellular organism with intracytoplasmic inclusions on Giemsa stain, and a biphasic cycle: infectious elementary bodies and replicating reticulate bodies; nucleic acid amplification is the test of choice.', 'Inclusions in epithelial cells and the elementary/reticulate body cycle are the defining features, and NAAT is what modern practice uses.'],
        w: [
          ['A cell-free organism growing on blood agar in 24 hours.', 'It is obligate intracellular and cannot grow on plain agar.'],
          ['A motile spirochete visible on dark-ground microscopy.', 'Spirochetes describe treponemes; the agent here is a round intracellular inclusion former.'],
        ],
        ex: 'Chlamydia: obligate intracellular, elementary body (infectious, enters the cell) and reticulate body (replicating, intracellular), inclusions on Giemsa, diagnosed by NAAT (Quantaray scenario 23).',
      },
      {
        q: 'Why must gonorrhoea coverage be added even when chlamydia is suspected?',
        c: ['Coinfection with Neisseria gonorrhoeae is common, and untreated gonorrhoea drives pelvic inflammatory disease and transmission, so both are treated together.', 'Both organisms ascend and coexist frequently; treating one alone leaves the other untreated and reinfection common.'],
        w: [
          ['Because chlamydia is a fungus and needs antifungal cover.', 'Chlamydia is a bacterium; antifungal coverage is not the reason.'],
          ['Because gonorrhoea is a virus that chlamydia treatment activates.', 'Gonorrhoea is a Gram-negative diplococcus; there is no such activation.'],
        ],
        ex: 'Pelvic inflammatory disease is treated with combined coverage of gonorrhoea and chlamydia plus anaerobes, with partner treatment and testing for HIV and syphilis (Quantaray scenario 23).',
      },
      {
        q: 'What is the correct treatment plan?',
        c: ['A regimen covering chlamydia (for example doxycycline for 7 days or single-dose azithromycin) combined with ceftriaxone for gonococcal coverage, with partner treatment and a test of cure where indicated.', 'Both organisms must be covered, partners treated to prevent ping-pong reinfection, and adequacy of treatment verified in pregnancy or persistent symptoms.'],
        w: [
          ['Ceftriaxone alone in a single dose.', 'That treats gonorrhoea only, leaving chlamydia to persist and continue ascending.'],
          ['No treatment and no partner notification.', 'Untreated infection risks tubal scarring, infertility and ectopic pregnancy, and partners remain a source.'],
        ],
        ex: 'Treat chlamydia with doxycycline or azithromycin, add ceftriaxone for gonococcal coinfection, treat partners, and address the risk of tubal factor infertility. Excerpted regimens; local guidance and resistance differ (Quantaray scenario 23).',
      },
    ],
    pearls: [
      'Cervicitis with post-coital bleeding and pelvic pain: treat for both gonorrhoea and chlamydia (Quantaray scenario 23).',
      'Chlamydia is obligate intracellular with elementary and reticulate bodies; NAAT is the test (Quantaray scenario 23).',
      'Untreated ascending infection causes tubal scarring, infertility and ectopic pregnancy (Quantaray scenario 23).',
    ],
    outcome: 'She completes combined therapy, her partner is treated, and the pain and discharge settle within a week. Repeat testing at the recommended interval is negative and she is counselled about fertility follow-up.',
    outcomeLost: 'Chlamydia was left untreated after single-agent gonococcal therapy. The infection ascended, she developed a tubal abscess and needed admission and intravenous therapy.',
  },
  {
    n: 24,
    id: 'q24-psittacosis-parrot-fever',
    title: 'Fever and Headache After Cleaning a Parrot Cage',
    organism: 'Chlamydophila psittaci (psittacosis)',
    family: 'Chlamydiae',
    vignette: 'A 52-year-old bird breeder has four days of high fever to 39.8 C, a severe headache felt behind the eyes, dislike of bright light, dry cough and an enlarged spleen. Newly imported parrots arrived recently and he cleaned their cage and dried excreta.',
    locator: 'Phase 1 (febrile atypical pneumonia with bird exposure), Phase 2 (serology, intracellular inclusions), Phase 4 (tetracycline).',
    v: { hr: 110, bpSys: 108, bpDia: 66, rr: 26, temp: 39.8, spo2: 93 },
    presentation: {
      build: 'adult', ageYears: 52, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Flushed man shielding his eyes from the light', 'Dry cough, sweating'],
      focus: [0, 1.05, 0.15],
    },
    st: [
      {
        q: 'What exposure in the history is the key to this presentation?',
        c: ['Contact with birds or their dried excreta: psittacosis is a zoonosis acquired by inhaling contaminated dust from droppings or feather material.', 'The bird exposure is the diagnostic pivot; without it the illness looks like any atypical pneumonia.'],
        w: [
          ['Contact with reptiles at a pet shop.', 'Reptiles carry salmonellae, which cause gastroenteritis and bacteraemia, not this pneumonia.'],
          ['Drinking unpasteurised milk on a farm.', 'That exposure fits brucellosis, and the picture here includes photophobia and a bird source.'],
        ],
        ex: 'Psittacosis is a zoonosis from birds, acquired by inhaling dried droppings or respiratory secretions; it presents as fever, severe headache, photophobia, dry cough and atypical pneumonia (Quantaray scenario 24).',
      },
      {
        q: 'Which investigation confirms it?',
        c: ['Serology showing a rising antibody titre (complement fixation or microimmunofluorescence), with intracellular inclusion bodies on microscopic examination; the organism is obligate intracellular.', 'Paired serology is the practical confirmation because culture is hazardous and specialised, and inclusions establish the chlamydia-like nature.'],
        w: [
          ['Growth on MacConkey agar from sputum.', 'It is intracellular and does not grow on enteric media.'],
          ['A positive urinary antigen test for Legionella.', 'That is a different atypical organism, and the bird exposure points here.'],
        ],
        ex: 'Chlamydophila psittaci: obligate intracellular, diagnosed by serology (complement fixation or microimmunofluorescence) and inclusions on microscopy; culture requires containment (Quantaray scenario 24).',
      },
      {
        q: 'What is the correct treatment?',
        c: ['A tetracycline, doxycycline, for 14 to 21 days, with supportive care and notification of the avian source.', 'Intracellular organisms respond to tetracyclines, which achieve high intracellular levels; the long course prevents relapse.'],
        w: [
          ['Oral penicillin V for ten days.', 'Beta-lactams do not treat chlamydia-like organisms and are a classic wrong answer.'],
          ['Ampicillin intravenously for three days then discharge.', 'Same error: no cell-wall target for this organism and the course is far too short.'],
        ],
        ex: 'Psittacosis is treated with doxycycline for 14 to 21 days; the bird source is investigated and the case is notified. Excerpted regimen; local guidance may differ (Quantaray scenario 24).',
      },
      {
        q: 'Which complication should be watched for despite treatment?',
        c: ['Rare but serious features such as endocarditis, hepatitis, meningoencephalitis and respiratory failure, so clinical deterioration needs escalation.', 'Most patients improve quickly on tetracycline, but the severe end of the disease involves organs outside the lung and needs escalation.'],
        w: [
          ['Immediate progression to leprosy.', 'There is no such progression; leprosy is a different mycobacterial disease.'],
          ['A predictable rash on the palms and soles within a week.', 'Palmar rash suggests secondary syphilis or rickettsial disease, not psittacosis.'],
        ],
        ex: 'Psittacosis usually responds rapidly to doxycycline, but severe cases involve hepatitis, endocarditis, meningoencephalitis and respiratory failure (Quantaray scenario 24).',
      },
    ],
    pearls: [
      'Atypical pneumonia with severe headache and photophobia after bird contact: think psittacosis (Quantaray scenario 24).',
      'Diagnosis is by paired serology and inclusions on microscopy; it is obligate intracellular (Quantaray scenario 24).',
      'Doxycycline for 14 to 21 days; beta-lactams do not work (Quantaray scenario 24).',
    ],
    outcome: 'The fever falls within 48 hours of doxycycline, the headache and photophobia resolve and the splenomegaly regresses. The bird supplier is advised and he is taught to wet the cage litter before cleaning.',
    outcomeLost: 'Penicillin was prescribed and the fever persisted. The pneumonia progressed, he became hypoxic and needed admission for oxygen and a change of therapy.',
  },
  {
    n: 25,
    id: 'q25-rmsf-tick',
    title: 'Rash on the Palms After a Hike',
    organism: 'Rickettsia rickettsii (Rocky Mountain spotted fever)',
    family: 'Rickettsiae',
    vignette: 'A 30-year-old returns from a hiking trip with sudden high fever to 40.0 C, severe frontal headache and muscle aches. A faint blanching rash started on the wrists and ankles and has spread toward the trunk, now involving the palms and soles. He pulled a tick off his calf a week ago.',
    locator: 'Phase 1 (fever, headache, centripetal rash with palm and sole involvement), Phase 2 (IFA or PCR, endothelial tropism), Phase 4 (empiric doxycycline).',
    v: { hr: 118, bpSys: 104, bpDia: 64, rr: 22, temp: 40.0, spo2: 95 },
    presentation: {
      build: 'adult', ageYears: 30, skin: 'flushed',
      signs: [{ t: 'purpura' }],
      inspection: ['Flushed man with a mottled rash across the trunk and limbs', 'Small dark marks at the rash sites'],
      focus: [0, 1.0, 0.2],
    },
    st: [
      {
        q: 'Fever, headache and a rash appearing on the wrists and ankles after a tick bite. What is the first action?',
        c: ['Start treatment for a rickettsial infection immediately on clinical suspicion, without waiting for confirmatory serology, and take baseline bloods including platelets and liver enzymes.', 'Rocky Mountain spotted fever can kill within days; delay for serology is the documented reason patients die, and the baseline bloods are needed anyway.'],
        w: [
          ['Wait a week for paired serology before treating.', 'Paired serology takes weeks and the mortality of untreated disease is high; treatment is empirical.'],
          ['Give an antihistamine and review in the clinic in three days.', 'An antihistamine does nothing to an intracellular vasculitic infection and the delay is dangerous.'],
        ],
        ex: 'Rocky Mountain spotted fever presents with fever, severe headache, myalgia and a rash that begins on the wrists and ankles and spreads centripetally to the palms, soles and trunk, following a tick bite (Quantaray scenario 25).',
      },
      {
        q: 'Which laboratory or epidemiological feature supports the diagnosis?',
        c: ['Serology by immunofluorescence or PCR confirmation, with thrombocytopenia and raised transaminases as supportive clues; the organism is an obligate intracellular bacterium that targets vascular endothelium.', 'Endothelial infection explains the vasculitic rash, the low platelets and the raised liver enzymes, which are the practical bedside clues.'],
        w: [
          ['Growth of a Gram-positive coccus in blood culture.', 'The agent here does not grow in routine blood culture and is not a Gram-positive coccus.'],
          ['A stool culture growing Salmonella.', 'A stool culture does not investigate a vasculitic rash with a tick exposure.'],
        ],
        ex: 'Rickettsia rickettsii: obligate intracellular, tropism for vascular endothelium, diagnosed by immunofluorescence or PCR, with thrombocytopenia and transaminitis as supportive findings (Quantaray scenario 25).',
      },
      {
        q: 'The rash starts to show dark non-blanching spots. What does that mean?',
        c: ['The vasculitis is progressing to haemorrhagic lesions, which marks severe disease with a risk of shock and organ failure, so treatment must not be delayed.', 'Petechial change indicates endothelial damage with extravasation, and it is the point at which outcomes worsen.'],
        w: [
          ['It is a harmless drug reaction that needs no action.', 'Non-blanching spots in this illness indicate vasculitic progression, not a benign drug rash.'],
          ['It means the rash is fading and the patient is recovering.', 'Darkening to petechiae is deterioration, not recovery.'],
        ],
        ex: 'Petechial or purpuric evolution in rickettsial disease signals severe vasculitis with risk of shock and multi-organ failure (Quantaray scenario 25).',
      },
      {
        q: 'Which treatment is correct?',
        c: ['Doxycycline started empirically at the first suspicion, including in children where the illness is serious, with supportive care and monitoring for shock.', 'Doxycycline is the only agent shown to reduce mortality, and the risk of a short course staining teeth is outweighed by the risk of death.'],
        w: [
          ['Oral ampicillin and review in a week.', 'Ampicillin is ineffective against rickettsiae and a week of delay is dangerous.'],
          ['Chloramphenicol as first-line in every patient.', 'Doxycycline is the drug of choice; chloramphenicol is not first-line and carries its own risks.'],
        ],
        ex: 'Treat suspected rickettsial disease with doxycycline without waiting for confirmation; short courses are acceptable even in young children because the disease is potentially fatal. Excerpted regimen; local guidance may differ (Quantaray scenario 25).',
      },
    ],
    pearls: [
      'Rash beginning on wrists and ankles and reaching palms and soles after a tick bite: treat now, do not wait for serology (Quantaray scenario 25).',
      'Low platelets with raised transaminases support an endothelial infection (Quantaray scenario 25).',
      'Doxycycline is the drug of choice and delay is the main reason patients die (Quantaray scenario 25).',
    ],
    outcome: 'The fever breaks within 48 hours of doxycycline, the rash fades without scarring, and his platelets and liver enzymes normalise over the week. He is advised about tick precautions for future hikes.',
    outcomeLost: 'Serology was awaited before treatment. The rash became purpuric, he developed hypotension and needed intensive care with fluid resuscitation and prolonged therapy.',
  },
]

export const PART5 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const PART5_SPECS = specs

