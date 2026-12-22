// Quantaray general bacteriology scenarios 26-30, authored as playable decision trees.
import { assemble } from './assemble.js'

const specs = [
  {
    n: 26,
    id: 'q26-qfever-dairy',
    title: 'Headache and a Poorly Lung After Calving',
    organism: 'Coxiella burnetii (acute Q fever)',
    family: 'Rickettsiae and related organisms',
    vignette: 'A 46-year-old dairy farmer helped deliver a calving two weeks ago. He now has high fever to 39.7 C, a severe headache felt behind the eyes, deep fatigue, and a patchy pneumonia on the film. His liver enzymes are raised with a granulomatous picture on biopsy.',
    locator: 'Phase 1 (febrile pneumonia and hepatitis after livestock contact), Phase 2 (phase II IgM serology), Phase 4 (tetracycline).',
    v: { hr: 108, bpSys: 108, bpDia: 68, rr: 24, temp: 39.7, spo2: 94 },
    presentation: {
      build: 'adult', ageYears: 46, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Flushed, sweating man with a hand pressed to his forehead', 'Tired-looking, breathing a little fast'],
      focus: [0, 1.05, 0.15],
    },
    st: [
      {
        q: 'Which exposure in the history points to this infection?',
        c: ['Assisting at a calving: the organism is shed in high concentration in placenta and amniotic fluid, and it spreads by inhaling contaminated aerosols.', 'The birthing products of cattle, sheep and goats are the classic source; dried organisms in dust remain infectious.'],
        w: [
          ['Eating undercooked chicken in a restaurant.', 'Poultry is the source for campylobacter and salmonella, not this pneumonia with hepatitis.'],
          ['A tick bite during a hike.', 'Ticks transmit other rickettsiae; here the calving exposure is the clue.'],
        ],
        ex: 'Q fever is acquired by inhaling aerosols from the placenta, amniotic fluid, urine and feces of infected livestock; the organism forms a stable small cell variant resistant to drying (Quantaray scenario 26).',
      },
      {
        q: 'Which test confirms acute infection?',
        c: ['Elevated phase II IgM and IgG antibodies against the organism on serology; phase I antibodies at high titre suggest chronic infection.', 'The phase I to phase II antibody pattern is the specific way Q fever is staged, and the split matters because chronic disease follows acute infection.'],
        w: [
          ['A positive blood culture within 24 hours on routine media.', 'It is an obligate intracellular organism and is not recovered on routine media.'],
          ['A stool culture growing a non-lactose fermenter.', 'That test does not address a pulmonary and hepatic illness.'],
        ],
        ex: 'Coxiella burnetii: obligate intracellular, small cell variant resistant to heat and drying, diagnosed by serology with phase II IgM/IgG in acute disease and phase I high titres in chronic disease (Quantaray scenario 26).',
      },
      {
        q: 'Which organ complication makes follow-up necessary after the acute illness?',
        c: ['Chronic infection with endocarditis, especially in patients with valvular disease or implants, which needs prolonged therapy and surveillance.', 'A minority progress to chronic Q fever and endocarditis, which is why serology is repeated and pre-existing valve disease is recorded.'],
        w: [
          ['Progression to lepromatous leprosy.', 'That is a mycobacterial disease and has no relationship to Q fever.'],
          ['Immediate development of a brain abscess.', 'A brain abscess suggests nocardia or other pyogenic organisms, not the typical course here.'],
        ],
        ex: 'Chronic Q fever with endocarditis is the main late complication, particularly with pre-existing valve disease, vascular grafts or immunosuppression (Quantaray scenario 26).',
      },
      {
        q: 'What is the correct treatment for acute Q fever pneumonia?',
        c: ['A tetracycline, doxycycline, for 14 days, with supportive care and follow-up serology to exclude chronic infection.', 'Doxycycline reaches intracellular concentrations and is the recommended agent; the shorter course suits acute disease with later serological review.'],
        w: [
          ['Intravenous ceftriaxone monotherapy for three days.', 'A cephalosporin has no reliable activity and three days is far too short.'],
          ['No antibiotics since most cases resolve alone.', 'Treatment shortens illness and reduces the risk of progression to chronic disease.'],
        ],
        ex: 'Acute Q fever is treated with doxycycline for 14 days; chronic disease needs a much longer combination regimen and specialist input. Excerpted regimen; local guidance may differ (Quantaray scenario 26).',
      },
    ],
    pearls: [
      'Febrile pneumonia with hepatitis after assisting at a calving: think Q fever (Quantaray scenario 26).',
      'It is shed in placenta and amniotic fluid and survives drying in dust, so the exposure is often indirect (Quantaray scenario 26).',
      'Phase II antibodies indicate acute disease; high phase I titres point to chronic infection and endocarditis risk (Quantaray scenario 26).',
    ],
    outcome: 'Doxycycline brings the fever down within three days, his headache clears and the liver enzymes normalise over three weeks. Repeat serology at three months shows no progression, and his valve status is documented.',
    outcomeLost: 'Untreated, the illness ran for weeks with persistent fever and hepatitis, and he was later found to have a high phase I titre needing a long course for suspected endocarditis.',
  },
  {
    n: 27,
    id: 'q27-syphilis-chancre',
    title: 'A Painless Ulcer That Vanished',
    organism: 'Treponema pallidum (primary and secondary syphilis)',
    family: 'Spirochetes',
    vignette: 'A 29-year-old man noticed a firm, painless ulcer on the shaft of the penis six weeks ago; it healed without treatment. He now has a widespread rash including the palms and soles, flat moist warty lesions around the anus, and non-tender rubbery groin nodes. He feels mildly unwell.',
    locator: 'Phase 1 (painless chancre, then secondary rash on palms and soles), Phase 2 (dark-ground microscopy and two-step serology), Phase 4 (benzathine penicillin).',
    v: { hr: 88, bpSys: 122, bpDia: 78, rr: 16, temp: 37.4, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 29, skin: 'flushed',
      signs: [],
      inspection: ['Copper-coloured rash on the trunk with lesions on both palms', 'Flat moist warty lesions near the anus'],
      focus: [0, 1.0, 0.2],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'A painless ulcer that healed by itself, then a rash on the palms and soles. What does that sequence mean?',
        c: ['A primary chancre followed by a secondary eruption: the chancre heals untreated and the rash marks dissemination, so the patient is infectious and needs staging and testing now.', 'The chancre heals whether or not treatment is given, which is why the later rash is the moment the diagnosis is usually made.'],
        w: [
          ['Two unrelated skin problems that need no further testing.', 'The sequence is the classic natural history of syphilis and testing is essential.'],
          ['Chancroid, because the ulcer was painless.', 'Chancroid is painful with undermined edges; the chancre of syphilis is painless and indurated.'],
        ],
        ex: 'The infection begins as a painless indurated chancre in primary disease, then a disseminated maculopapular rash involving palms and soles with condylomata lata in secondary disease, and latent and tertiary stages after that (Quantaray scenario 27).',
      },
      {
        q: 'Which diagnostic combination is correct?',
        c: ['Dark-ground microscopy of lesion exudate showing motile corkscrew spirochetes, with a non-specific screen (VDRL or RPR) confirmed by a specific serological test (FTA-ABS or TPHA).', 'The organism cannot be cultured, so dark-ground microscopy plus the two-step serology is the standard route.'],
        w: [
          ['Gram stain showing Gram-negative diplococci inside pus cells.', 'That describes gonorrhoea, which does not explain a palm and sole rash.'],
          ['Culture on chocolate agar for 48 hours.', 'The organism is uncultivable in routine media, so culture is not the test.'],
        ],
        ex: 'The isolate: spirochete with axial filaments giving corkscrew motility, unculturable in vitro, diagnosed by dark-ground microscopy plus non-specific screening confirmed by a specific serological test (Quantaray scenario 27).',
      },
      {
        q: 'Which toxin-free feature explains why the ulcer healed without treatment?',
        c: ['The organism provokes little inflammation and the primary lesion resolves as the immune response develops, while the organism disseminates - healing of the chancre does not mean cure.', 'The painless, self-healing chancre is a trap: the infection is not cleared, it has moved into the bloodstream.'],
        w: [
          ['Because the ulcer was caused by a toxin that wore off.', 'There is no exotoxin; the lesion heals through the host response.'],
          ['Because antibiotics in food cleared the infection.', 'There is no such effect, and untreated syphilis progresses through its stages.'],
        ],
        ex: 'The chancre of primary syphilis heals spontaneously while the spirochetes disseminate, which is why untreated disease progresses to secondary and latent stages (Quantaray scenario 27).',
      },
      {
        q: 'What is the correct treatment for early syphilis?',
        c: ['A single intramuscular dose of benzathine penicillin, with partner testing and treatment, and follow-up non-treponemal titres to confirm a falling response.', 'Depot penicillin maintains treponemicidal levels for the slow-dividing organism; the titre fall confirms cure.'],
        w: [
          ['Oral ciprofloxacin for five days.', 'That regimen has no established role and five days is inadequate for a slow-dividing spirochete.'],
          ['Gentamicin for a week with no serological follow-up.', 'Gentamicin is not the recommended agent and without follow-up titres cure is unverified.'],
        ],
        ex: 'Early syphilis is treated with benzathine penicillin by intramuscular injection; late and neurosyphilis need longer regimens, and non-treponemal titres are followed to confirm response. Excerpted regimen; local guidance may differ (Quantaray scenario 27).',
      },
    ],
    pearls: [
      'A painless ulcer that heals on its own is not cure: watch for the secondary rash on palms and soles (Quantaray scenario 27).',
      'Diagnosis is dark-ground microscopy plus non-specific screening confirmed by a specific serological test (Quantaray scenario 27).',
      'Benzathine penicillin is the treatment; follow the titre down to confirm cure (Quantaray scenario 27).',
    ],
    outcome: 'The rash fades over two weeks after the injection, the condylomata flatten and the VDRL titre falls fourfold by three months. His partner is tested and treated, and he is counselled about condom use and repeat testing for HIV.',
    outcomeLost: 'He was treated with a non-recommended agent. The rash persisted, and the infection remained untreated, risking late cardiovascular and neurological disease.',
  },
  {
    n: 28,
    id: 'q28-leptospira-weils',
    title: 'Jaundice, Red Eyes and Agony in the Calves',
    organism: 'Leptospira interrogans (Weil disease)',
    family: 'Spirochetes',
    vignette: 'A 39-year-old sewer worker has three days of high fever to 39.6 C, severe calf pain that makes walking difficult, and eyes that are red without any discharge. He is jaundiced, passing little dark urine, and has purpuric spots on the shins. He worked in flooded drains after heavy rain.',
    locator: 'Phase 1 (jaundice, conjunctival suffusion, calf tenderness after rodent urine exposure), Phase 2 (dark-ground microscopy, MAT), Phase 4 (parenteral penicillin plus support).',
    v: { hr: 124, bpSys: 94, bpDia: 56, rr: 26, temp: 39.6, spo2: 94 },
    presentation: {
      build: 'adult', ageYears: 39, skin: 'dusky',
      signs: [{ t: 'purpura' }],
      inspection: ['Jaundiced skin and yellow conjunctivae that are also inflamed', 'Small purpuric spots on both shins'],
      focus: [0, 1.0, 0.2],
    },
    st: [
      {
        q: 'Jaundice, red eyes without discharge and calf pain after wading in flood water. What is the priority?',
        c: ['Assess for severe illness with kidney and liver injury and bleeding risk: fluids, bloods including renal and liver function and clotting, urine output monitoring, and empiric antibiotics.', 'The triad of jaundice, kidney failure and bleeding marks severe disease, which needs resuscitation and monitoring alongside antimicrobials.'],
        w: [
          ['Treat as hepatitis A and give no antibiotics.', 'A water-borne spirochetal infection with conjunctival suffusion and calf pain is not hepatitis A, and it needs antibiotics.'],
          ['Discharge with an eye ointment for conjunctivitis.', 'The red eyes are suffusion from vasculitis, not an eye infection, and the patient is severely ill.'],
        ],
        ex: 'The infection is acquired from water or soil contaminated with rodent urine; severe disease presents with jaundice, acute kidney injury and haemorrhage, with conjunctival suffusion and calf tenderness as classical clues (Quantaray scenario 28).',
      },
      {
        q: 'Which diagnostic tests fit?',
        c: ['Dark-ground microscopy showing thin spirochetes with hooked ends, then confirmation by the microscopic agglutination test or PCR.', 'The question-mark morphology is the classic description, and MAT or PCR confirms; culture is slow and specialised.'],
        w: [
          ['Blood culture on MacConkey agar in 24 hours.', 'Routine enteric media do not recover leptospires, which grow only on specialised media over weeks.'],
          ['Ziehl-Neelsen staining of sputum.', 'That investigates mycobacteria, not spirochetes.'],
        ],
        ex: 'Leptospira interrogans: thin spirochete with hooked ends, motile, seen on dark-ground microscopy, confirmed by microscopic agglutination testing or PCR (Quantaray scenario 28).',
      },
      {
        q: 'Why does this organism cause bleeding and kidney injury?',
        c: ['It damages capillary endothelium and renal tubular cells, giving vasculitis with capillary leakage, jaundice and acute kidney injury.', 'Endothelial and tubular injury explains the purpura, the jaundice and the falling urine output.'],
        w: [
          ['It produces a single exotoxin that dissolves skeletal muscle.', 'There is no such toxin; the muscle pain comes from vasculitic involvement.'],
          ['It blocks the bile duct mechanically with a biofilm.', 'Jaundice here is hepatocellular and capillary, not mechanical obstruction.'],
        ],
        ex: 'Leptospiral vasculitis damages endothelium and tubules, producing jaundice, acute kidney injury and haemorrhage; myocardial and pulmonary involvement can also occur (Quantaray scenario 28).',
      },
      {
        q: 'Which treatment plan is correct?',
        c: ['Parenteral penicillin or ceftriaxone started promptly, with fluid and electrolyte management, renal support including dialysis if needed, and monitoring for pulmonary haemorrhage.', 'The illness severity drives support; early beta-lactam therapy shortens the illness, and dialysis is often required in Weil disease.'],
        w: [
          ['Oral co-trimoxazole and observation at home.', 'A patient with jaundice, purpura and oliguria needs admission, parenteral therapy and renal monitoring.'],
          ['No antibiotics because the illness is self-limiting.', 'Severe leptospirosis has significant mortality and is treated with antimicrobials plus support.'],
        ],
        ex: 'Severe leptospirosis: intravenous penicillin or a third-generation cephalosporin plus fluid, electrolyte and renal support, with dialysis where indicated. Excerpted regimen; local guidance may differ (Quantaray scenario 28).',
      },
    ],
    pearls: [
      'Jaundice, red eyes without discharge and calf pain after flood water or rodents: think leptospirosis (Quantaray scenario 28).',
      'Dark-ground microscopy shows thin spirochetes with hooked ends; MAT confirms (Quantaray scenario 28).',
      'Weil disease is jaundice plus acute kidney injury plus haemorrhage and needs parenteral therapy and renal support (Quantaray scenario 28).',
    ],
    outcome: 'Penicillin is started after blood cultures, his urine output improves with careful fluid management, the jaundice fades over two weeks and the purpura resolves. He recovers renal function and is given protective equipment advice for drain work.',
    outcomeLost: 'The severity was underestimated and care was delayed. He developed worsening renal failure needing dialysis and a pulmonary haemorrhage requiring intensive care.',
  },
  {
    n: 29,
    id: 'q29-actinomyces-lumpy-jaw',
    title: 'A Hard Jaw With Yellow Specks',
    organism: 'Actinomyces israelii (cervicofacial actinomycosis)',
    family: 'Anaerobic Gram-positive bacilli',
    vignette: 'A 40-year-old man has a slowly growing, painless, hard swelling over the angle of the jaw three months after a dental extraction. Several small openings have appeared in the skin, discharging pus that contains bright yellow specks.',
    locator: 'Phase 1 (chronic indurated jaw swelling with sinuses and sulfur granules), Phase 2 (Gram-positive branching filaments, anaerobic culture), Phase 4 (prolonged penicillin plus drainage).',
    v: { hr: 88, bpSys: 124, bpDia: 78, rr: 16, temp: 37.5, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 40, skin: 'flushed',
      signs: [{ t: 'abscess', site: 'hand-right' }],
      inspection: ['Firm swelling at the angle of the jaw', 'Small discharging openings on the overlying skin'],
      focus: [-0.2, 1.15, 0.1],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'A painless hard jaw swelling with discharging sinuses after a dental extraction. What is the working diagnosis?',
        c: ['A chronic anaerobic bacterial infection of the jaw, most likely actinomycosis: the sulfur granules and sinus tracts after dental work are characteristic.', 'The organism is a normal mouth commensal that becomes pathogenic after mucosal breach, producing chronic indurated disease with draining sinuses.'],
        w: [
          ['An acute dental abscess needing only a three-day course of antibiotics.', 'A three-month indurated swelling with sinuses is chronic, not acute, and needs prolonged therapy.'],
          ['A fungal infection of the jaw.', 'Sulfur granules with branching filaments are bacterial, and antifungal therapy is a classic wrong answer.'],
        ],
        ex: 'Cervicofacial actinomycosis follows dental extraction or mucosal trauma; it produces a chronic, painless, hard swelling with multiple draining sinuses containing yellow sulfur granules (Quantaray scenario 29).',
      },
      {
        q: 'Which laboratory findings confirm it?',
        c: ['Gram-positive branching filaments with club-shaped ends on microscopy of a crushed granule, non-acid-fast, with anaerobic culture yielding molar-tooth colonies.', 'Branching filaments that are not acid-fast and grow anaerobically into molar-tooth colonies are the defining features, which separates it from Nocardia.'],
        w: [
          ['Acid-fast branching filaments that grow aerobically.', 'Aerobic, partially acid-fast branching filaments describe Nocardia; this organism is anaerobic and not acid-fast.'],
          ['Gram-negative rods in parallel chains like railroad tracks.', 'Chains of coccobacilli describe Haemophilus ducreyi, not branching filaments.'],
        ],
        ex: 'Actinomyces israelii: anaerobic Gram-positive branching filament, non-acid-fast, club-shaped ends, molar-tooth colonies on anaerobic culture, commensal of the mouth (Quantaray scenario 29).',
      },
      {
        q: 'Why must treatment last months rather than days?',
        c: ['The colonies sit in dense avascular fibrotic tissue where drug penetration is poor, so prolonged therapy plus surgical drainage is needed to eradicate them.', 'Fibrosis around the colonies is the reason short courses fail and relapse is common.'],
        w: [
          ['Because the organism forms spores that resist heat.', 'Spores are not the issue; avascular fibrosis and poor penetration are.'],
          ['Because it is an obligate aerobe that needs oxygen to die.', 'The organism is anaerobic, and prolonged therapy is about tissue penetration.'],
        ],
        ex: 'Actinomycosis requires prolonged high-dose penicillin (intravenous initially, then oral for months) together with surgical drainage and removal of dead tissue (Quantaray scenario 29).',
      },
      {
        q: 'Which treatment plan is correct?',
        c: ['High-dose intravenous penicillin initially, then oral penicillin for several months, with surgical drainage of the sinuses and removal of any nidus such as a necrotic tooth.', 'Combined long-term penicillin and source control is what cures actinomycosis; either alone relapses.'],
        w: [
          ['Oral fluconazole for five days.', 'Fluconazole is an antifungal and this is a bacterial infection, and five days is far too short.'],
          ['A single dose of intramuscular benzathine penicillin.', 'A single dose cannot penetrate fibrotic tissue; months of therapy are needed.'],
        ],
        ex: 'Treat actinomycosis with prolonged penicillin and surgical drainage; the fibrotic masses require months of therapy. Excerpted regimen; local guidance may differ (Quantaray scenario 29).',
      },
    ],
    pearls: [
      'Chronic hard jaw swelling with draining sinuses and yellow sulfur granules after dental work: actinomycosis (Quantaray scenario 29).',
      'It is an anaerobic, non-acid-fast, Gram-positive branching filament: unlike aerobic, partially acid-fast Nocardia (Quantaray scenario 29).',
      'Prolonged penicillin plus surgical drainage is required because fibrosis blocks drug penetration (Quantaray scenario 29).',
    ],
    outcome: 'After drainage and intravenous penicillin the sinuses stop discharging within two weeks, the induration softens over two months of oral therapy and the jaw contour returns to normal with no recurrence at review.',
    outcomeLost: 'A short course of an inappropriate agent left the disease smouldering; new sinuses appeared and the swelling extended toward the mandible, needing wider surgery.',
  },
  {
    n: 30,
    id: 'q30-nocardia-brain-abscess',
    title: 'Seizures in a Transplant Patient',
    organism: 'Nocardia asteroides (disseminated pulmonary and cerebral nocardiosis)',
    family: 'Aerobic actinomycetes',
    vignette: 'A 55-year-old kidney transplant recipient on immunosuppression has two weeks of fever and productive cough, then a seizure and left-sided weakness. Chest imaging shows lung abscesses and head imaging shows a large ring-enhancing lesion with surrounding swelling.',
    locator: 'Phase 1 (immunosuppressed patient with lung abscesses and a brain lesion), Phase 2 (branching filaments, weakly acid-fast, aerobic), Phase 4 (co-trimoxazole combination plus drainage).',
    v: { hr: 108, bpSys: 118, bpDia: 70, rr: 22, temp: 38.8, spo2: 94 },
    presentation: {
      build: 'adult', ageYears: 55, skin: 'pale',
      signs: [{ t: 'sweat' }],
      inspection: ['Patient drowsy after a seizure, with left arm weakness', 'Flushed, sweating, coughing'],
      focus: [0, 1.05, 0.15],
    },
    st: [
      {
        q: 'A transplant patient with fever, lung abscesses and a new brain lesion. What is the first priority?',
        c: ['Stabilise the seizure and raised intracranial pressure, image the brain, and obtain specimens (sputum, blood, and aspirate if safe) for bacterial, mycobacterial and fungal studies before or alongside empiric therapy.', 'An immunosuppressed patient with a ring-enhancing lesion needs urgent imaging and a microbiological diagnosis, because the differential is wide and the wrong empiric choice costs the patient.'],
        w: [
          ['Start empiric antifungal therapy alone and defer imaging.', 'The differential includes bacterial causes such as a filamentous Gram-positive rod; imaging and specimens are needed, not a single blind guess.'],
          ['Discharge with antiepileptic drugs and clinic follow-up.', 'A transplant patient with a brain abscess and fever needs admission and urgent treatment.'],
        ],
        ex: 'Nocardiosis affects immunocompromised hosts, spreading from the lungs to the brain to cause ring-enhancing abscesses; soil-derived aerobic actinomycetes enter by inhalation (Quantaray scenario 30).',
      },
      {
        q: 'Which staining feature distinguishes it from Actinomyces?',
        c: ['Gram-positive branching filaments that are weakly or partially acid-fast (retaining stain with weak acid decolorisation) and grow aerobically.', 'Partial acid-fastness and aerobic growth separate Nocardia from the anaerobic, non-acid-fast Actinomyces.'],
        w: [
          ['Anaerobic growth with no acid-fastness and molar-tooth colonies.', 'That describes Actinomyces israelii, the main look-alike.'],
          ['Gram-negative diplococci inside neutrophils.', 'That describes neisseria, which does not form branching filaments.'],
        ],
        ex: 'Nocardia asteroides: Gram-positive branching filamentous bacterium, strictly aerobic, weakly acid-fast, soil organism, causes pulmonary and cerebral abscesses in immunocompromised patients (Quantaray scenario 30).',
      },
      {
        q: 'Why is the brain lesion the decisive problem?',
        c: ['Cerebral abscesses carry high mortality and need neurosurgical drainage plus an agent that penetrates the central nervous system.', 'Drainage reduces mass effect and gives the organism, while the antibiotic must cross into brain tissue and pus.'],
        w: [
          ['Because brain lesions in this setting are always sterile.', 'In an immunosuppressed patient with lung abscesses, a ring-enhancing lesion is very likely infected.'],
          ['Because it will resolve once the chest clears.', 'Cerebral abscesses need their own drainage and CNS-penetrant therapy.'],
        ],
        ex: 'Cerebral nocardiosis requires neurosurgical drainage and a CNS-penetrant regimen, with prolonged therapy and review of immunosuppression (Quantaray scenario 30).',
      },
      {
        q: 'Which regimen fits disseminated nocardiosis with a brain abscess?',
        c: ['High-dose co-trimoxazole as the backbone with a carbapenem for CNS penetration, plus neurosurgical drainage and adjustment of immunosuppression, continued for a prolonged course.', 'Co-trimoxazole is the standard backbone, a carbapenem adds CNS-active cover, and drainage plus prolonged therapy prevent relapse.'],
        w: [
          ['Standard penicillin G alone.', 'Penicillin alone is inadequate for nocardia and does not give the CNS cover needed here.'],
          ['Amphotericin B as sole therapy.', 'This is a bacterial infection; antifungal monotherapy misses it entirely.'],
        ],
        ex: 'Disseminated nocardiosis: high-dose co-trimoxazole with a carbapenem or other CNS-penetrant agent, neurosurgical drainage, prolonged duration, and reduction of immunosuppression where possible. Excerpted regimen; local guidance and susceptibility differ (Quantaray scenario 30).',
      },
    ],
    pearls: [
      'Immunosuppressed patient with lung abscesses plus a ring-enhancing brain lesion: consider nocardia (Quantaray scenario 30).',
      'Nocardia is aerobic and weakly acid-fast; Actinomyces is anaerobic and not acid-fast (Quantaray scenario 30).',
      'Co-trimoxazole backbone plus CNS-penetrant cover, drainage and prolonged therapy (Quantaray scenario 30).',
    ],
    outcome: 'The abscess is aspirated, the organism grows within days and confirms the diagnosis. Co-trimoxazole with a carbapenem shrinks both the lung and brain lesions over six weeks, his weakness recovers with rehabilitation and immunosuppression is reduced under specialist care.',
    outcomeLost: 'Treatment was delayed and the wrong class of drug was used. The brain abscess expanded with worsening mass effect, he needed emergency decompression and a long intensive care stay.',
  },
]

export const PART6 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const PART6_SPECS = specs

