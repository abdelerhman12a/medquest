// Quantaray general bacteriology scenarios 16-20, authored as playable decision trees.
import { assemble } from './assemble.js'

const specs = [
  {
    n: 16,
    id: 'q16-pertussis-whoop',
    title: 'Coughing Fits That End in a Whoop',
    organism: 'Bordetella pertussis',
    family: 'Fastidious Gram-negative coccobacilli',
    vignette: 'A 2-month-old with no vaccinations has three weeks of coughing fits: bursts of rapid coughs on one breath, ending in a high-pitched whoop, sometimes followed by vomiting. Between fits he is exhausted. He has had a brief blue episode during a fit, and there is a small subconjunctival haemorrhage.',
    locator: 'Phase 1 (paroxysmal stage of whooping cough), Phase 2 (lymphocytosis, Regan-Lowe culture, PCR), Phase 4 (macrolide plus supportive care).',
    v: { hr: 168, bpSys: 78, bpDia: 46, rr: 56, temp: 37.8, spo2: 91 },
    presentation: {
      build: 'child', ageYears: 0.2, skin: 'pale',
      signs: [{ t: 'sweat' }],
      inspection: ['Small infant exhausted between coughing fits', 'Red spot on the white of one eye'],
      focus: [0, 1.05, 0.1],
    },
    st: [
      {
        q: 'He desaturates during a coughing fit. What is the first priority?',
        c: ['Support the airway during and after the paroxysm: position, suction secretions, give humidified oxygen and monitor saturation, and admit an infant of this age.', 'Infants with pertussis desaturate and apnoea during paroxysms; monitoring and oxygen are the immediate need, especially under 6 months where apnoea is the main danger.'],
        w: [
          ['Prescribe a cough suppressant and send him home.', 'Cough suppressants do not quiet whooping cough, and an infant with apnoea and cyanosis cannot be managed at home.'],
          ['Start a beta-lactam antibiotic and no airway monitoring.', 'Beta-lactams do not treat whooping cough, and airway monitoring is exactly what this infant needs.'],
        ],
        ex: 'Pertussis has three stages: catarrhal, paroxysmal (fits of cough ending in a whoop, post-tussive vomiting, cyanosis) and convalescent; infants under 6 months are at risk of apnoea, and the organism is spread by droplets (Quantaray scenario 16).',
      },
      {
        q: 'Which investigation set supports the diagnosis?',
        c: ['Full blood count showing marked lymphocytosis (often over 30,000 per microlitre) plus a nasopharyngeal swab for PCR, with culture on Regan-Lowe charcoal blood agar growing pearl-like mercury-drop colonies.', 'The lymphocytosis is characteristic (the organism produces a lymphocyte-promoting factor), PCR is the fastest confirmation and culture on charcoal blood agar is the classic gold standard.'],
        w: [
          ['Neutrophilia with a blood film showing malaria parasites.', 'Whooping cough raises lymphocytes, not neutrophils, and this is a respiratory illness.'],
          ['Sputum culture on MacConkey agar growing a lactose fermenter.', 'That selects enteric rods; the organism is fastidious and needs charcoal blood agar and a nasopharyngeal specimen.'],
        ],
        ex: 'Pertussis: marked lymphocytosis, nasopharyngeal swab for PCR, culture on Regan-Lowe or Bordet-Gengou charcoal blood agar giving small glistening colonies after several days (Quantaray scenario 16).',
      },
      {
        q: 'Which toxin effects explain the paroxysms and the lymphocytosis?',
        c: ['Pertussis toxin (lymphocytosis-promoting factor) and tracheal cytotoxin, with filamentous haemagglutinin and pertactin for adhesion.', 'Pertussis toxin ADP-ribosylates G proteins and drives the lymphocytosis, while tracheal cytotoxin paralyses the cilia so the cough has to clear the airway.'],
        w: [
          ['A single exotoxin that lyses red cells and causes bloody diarrhoea.', 'There is no such toxin in pertussis; the diarrhoea picture belongs elsewhere.'],
          ['A superantigen causing a widespread rash and shock.', 'That describes toxic shock syndromes of staphylococci and streptococci.'],
        ],
        ex: 'Virulence of B. pertussis: pertussis toxin (lymphocytosis-promoting factor), tracheal cytotoxin, filamentous haemagglutinin, pertactin, and adenylate cyclase toxin (Quantaray scenario 16).',
      },
      {
        q: 'Which management plan is correct?',
        c: ['A macrolide (azithromycin) to clear carriage and reduce transmission, plus supportive respiratory care, admission with apnoea monitoring, and prophylaxis plus vaccination for household contacts.', 'Antibiotics reduce spread more than they shorten the paroxysmal stage, which resolves as the ciliated epithelium regenerates; young infants need monitoring and contacts need prophylaxis.'],
        w: [
          ['Cough suppressants plus a beta-lactam and no contact prophylaxis.', 'Neither cough suppressants nor beta-lactams help, and unprophylaxed contacts continue the spread.'],
          ['A short course of steroids alone to stop the cough.', 'Steroids do not treat pertussis and leave the infant unmonitored during apnoeas.'],
        ],
        ex: 'Treat pertussis with a macrolide plus supportive care, admit young infants for apnoea monitoring, give chemoprophylaxis to household contacts and complete vaccination schedules. Excerpted regimens; local guidance may differ (Quantaray scenario 16).',
      },
    ],
    pearls: [
      'Paroxysms with a whoop and post-tussive vomiting in an unvaccinated infant is pertussis, and apnoea is the danger under 6 months (Quantaray scenario 16).',
      'Marked lymphocytosis plus a nasopharyngeal PCR and Regan-Lowe culture confirm it (Quantaray scenario 16).',
      'Macrolides cut transmission; the cough resolves only as the ciliated epithelium regenerates (Quantaray scenario 16).',
    ],
    outcome: 'Azithromycin is started, the apnoea monitor shows no further pauses after 48 hours, and the paroxysms become less frequent over the next fortnight. He is feeding again, the household is given prophylaxis and his schedule is completed.',
    outcomeLost: 'Without monitoring the infant had a prolonged apnoea at home. He was brought in blue and needed resuscitation and ventilation on the paediatric intensive care unit.',
  },
  {
    n: 17,
    id: 'q17-brucella-undulant-fever',
    title: 'Evening Fevers and Night Sweats on a Farm',
    organism: 'Brucella melitensis',
    family: 'Fastidious Gram-negative coccobacilli',
    vignette: 'A 38-year-old livestock farmer has six weeks of fevers that climb to 39.5 C each evening and settle by morning, drenching night sweats with a musty smell, joint pains and profound fatigue. The liver and spleen are palpable. He drinks unpasteurised goat cheese from his own herd.',
    locator: 'Phase 1 (undulant fever with animal exposure), Phase 2 (blood culture and SAT), Phase 4 (prolonged dual therapy).',
    v: { hr: 104, bpSys: 112, bpDia: 70, rr: 20, temp: 39.5, spo2: 96 },
    presentation: {
      build: 'adult', ageYears: 38, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Flushed, sweating man who looks exhausted', 'Slight fullness in the upper abdomen'],
      focus: [0, 0.95, 0.25],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Undulant fever after unpasteurised dairy and livestock contact. What is the key exposure to record and the specimen to take?',
        c: ['Record occupational and dietary exposure to goats, cattle and unpasteurised dairy, then take blood cultures (and marrow if needed) with serology, warning the lab so it holds cultures long enough.', 'The organism is slow-growing and intracellular, so the history and a lab that knows to keep the culture are what make the diagnosis.'],
        w: [
          ['Record only recent travel abroad and send a throat swab.', 'The exposure here is occupational and dietary at home; a throat swab does not recover an intracellular blood-borne organism.'],
          ['Take no cultures and treat empirically for malaria.', 'Malaria is a differential, but abandoning cultures loses the diagnosis and the wrong treatment follows.'],
        ],
        ex: 'The illness is a zoonosis acquired from unpasteurised dairy or direct contact with infected animals; it presents as undulant fever, sweats, arthralgia and hepatosplenomegaly (Quantaray scenario 17).',
      },
      {
        q: 'The lab reports the isolate. Which description fits?',
        c: ['Small, non-motile, fastidious Gram-negative coccobacilli that grow slowly in blood culture, are oxidase- and urease-positive, and are confirmed by a rising serum agglutination titre.', 'Brucella is a slow-growing intracellular coccobacillus, oxidase and urease positive, diagnosed with blood culture plus serology.'],
        w: [
          ['A large motile lactose fermenter with a positive string test.', 'A mucoid string-forming lactose fermenter describes Klebsiella, not the small Gram-negative coccobacillus in this case.'],
          ['An acid-fast rod grown on Lowenstein-Jensen medium.', 'Acid-fast slow growth is mycobacterial; the agent here is a Gram-negative coccobacillus.'],
        ],
        ex: 'Brucella: small non-motile fastidious Gram-negative coccobacillus, obligate intracellular, oxidase and urease positive, blood culture and serum agglutination test for diagnosis (Quantaray scenario 17).',
      },
      {
        q: 'Why must this infection be treated for weeks rather than days?',
        c: ['It survives inside macrophages in the reticuloendothelial system, so short courses leave a reservoir and relapse is common.', 'Intracellular persistence in macrophages and the reticuloendothelial organs is why prolonged dual therapy and follow-up for relapse are needed.'],
        w: [
          ['Because the organism forms spores that resist all antibiotics.', 'Brucella does not form spores; persistence is intracellular.'],
          ['Because it grows only in the presence of oxygen and dies within a day.', 'It is a facultative intracellular organism; the reason for long therapy is macrophage survival, not a need for oxygen.'],
        ],
        ex: 'Brucella persists intracellularly in macrophages, so relapse is common after short courses; doxycycline plus rifampicin or an aminoglycoside for at least six weeks is the standard, with attention to spondylitis, endocarditis and orchitis (Quantaray scenario 17).',
      },
      {
        q: 'Which regimen is correct?',
        c: ['Prolonged dual therapy, doxycycline plus rifampicin for a minimum of six weeks, with follow-up for relapse and complications such as spondylitis or endocarditis.', 'Two agents for at least six weeks reduce relapse; single-agent or short courses fail.'],
        w: [
          ['Five days of oral amoxicillin and no follow-up.', 'A five-day single agent course in an intracellular infection practically guarantees relapse.'],
          ['A single intramuscular dose of benzathine penicillin.', 'That is the syphilis regimen and has no place in brucellosis.'],
        ],
        ex: 'Brucellosis treatment: doxycycline with rifampicin (or streptomycin) for at least six weeks, with prolonged courses for focal disease. Excerpted regimen; local guidance may differ (Quantaray scenario 17).',
      },
    ],
    pearls: [
      'Undulant evening fever with night sweats and unpasteurised dairy: think brucellosis (Quantaray scenario 17).',
      'Warn the lab: Brucella is slow-growing and intracellular, so cultures need time and care (Quantaray scenario 17).',
      'Prolonged dual therapy for at least six weeks prevents relapse; single short courses do not (Quantaray scenario 17).',
    ],
    outcome: 'Doxycycline and rifampicin are started and continued for six weeks. The evening fevers stop in the second week, the sweats settle, the spleen shrinks and his joints stop aching. He is reviewed for relapse and taught the risk of unpasteurised dairy.',
    outcomeLost: 'A short course of a single agent stopped the fever briefly. He relapsed within two months with fever and back pain, and imaging showed vertebral involvement needing months of therapy.',
  },
  {
    n: 18,
    id: 'q18-legionella-hotel',
    title: 'Confusion and Pneumonia After a Hotel Stay',
    organism: 'Legionella pneumophila',
    family: 'Fastidious Gram-negative bacilli',
    vignette: 'A 68-year-old man who has just returned from a hotel stay presents with two days of fever to 40.2 C, breathlessness, dry cough, confusion and watery diarrhoea. His sodium is low and the chest film shows a patchy infiltrate. The hotel ran its air conditioning from a cooling tower.',
    locator: 'Phase 1 (severe atypical pneumonia with confusion and hyponatraemia), Phase 2 (BCYE culture and urinary antigen), Phase 4 (intracellularly active agent).',
    v: { hr: 122, bpSys: 100, bpDia: 60, rr: 30, temp: 40.2, spo2: 90 },
    presentation: {
      build: 'adult', ageYears: 68, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Older man confused about where he is', 'Flushed and sweating, breathing fast'],
      focus: [0, 1.05, 0.15],
    },
    st: [
      {
        q: 'Elderly, confused, hypoxic with low sodium. What is the first priority?',
        c: ['Treat as severe pneumonia: oxygen to a monitored target, fluids and electrolyte assessment, blood and sputum cultures, and early antibiotics that cover atypical intracellular organisms.', 'Confusion plus hypoxia in an older patient is severe pneumonia; the extrapulmonary features and hyponatraemia are clues, not a reason to delay antibiotics.'],
        w: [
          ['Sedate him for agitation and defer antibiotics until the culture.', 'Sedation without treating the hypoxia and infection is dangerous, and cultures should not delay antibiotics in severe pneumonia.'],
          ['Send him home with an oral cough syrup.', 'A hypoxic, confused older patient with a lobar infiltrate needs admission and parenteral therapy.'],
        ],
        ex: 'Legionnaires disease presents as severe pneumonia with confusion, diarrhoea and hyponatraemia, acquired by inhaling aerosols from contaminated water systems such as cooling towers and showers (Quantaray scenario 18).',
      },
      {
        q: 'Which laboratory approach confirms it?',
        c: ['Sputum culture on buffered charcoal yeast extract agar with L-cysteine and iron, plus a urinary antigen test for serogroup 1.', 'The organism needs cysteine and iron to grow and is poorly seen on Gram stain; the urinary antigen gives a rapid answer for the commonest serogroup.'],
        w: [
          ['Growth on plain blood agar within 24 hours.', 'It does not grow on plain blood agar; the cysteine-supplemented charcoal medium is required.'],
          ['A positive cold agglutinins test.', 'Cold agglutinins suggest Mycoplasma, a different atypical organism.'],
        ],
        ex: 'Legionella: weakly staining Gram-negative rod, requires BCYE agar with L-cysteine and iron, urinary antigen for serogroup 1, direct fluorescent antibody and PCR also used (Quantaray scenario 18).',
      },
      {
        q: 'Which feature on the history is the classic source clue?',
        c: ['Aerosol from a contaminated engineered water system, such as a cooling tower, spa or shower, with no person-to-person spread.', 'Legionella is an environmental organism spread by aerosols from water systems; that is why cases cluster around buildings and are investigated by public health.'],
        w: [
          ['Direct contact with an infected patient on the ward.', 'Person-to-person spread is not the route; the source is environmental water.'],
          ['Eating undercooked pork at the hotel.', 'That exposure fits a food-borne zoonosis, not a water-aerosol pneumonia.'],
        ],
        ex: 'Legionella is transmitted by inhaling aerosols from contaminated cooling towers, spas, showers and humidifiers; there is no person-to-person transmission, and the implicated water system is sampled and treated (Quantaray scenario 18).',
      },
      {
        q: 'Which treatment is correct?',
        c: ['An agent that concentrates intracellularly, such as a respiratory fluoroquinolone or a macrolide, at appropriate doses, with supportive care and correction of the sodium.', 'The organism lives in alveolar macrophages, so intracellularly active drugs are required; beta-lactams alone do not work.'],
        w: [
          ['High-dose intravenous penicillin G or ampicillin alone.', 'Cell-wall agents do not penetrate the intracellular niche, which is why this is a classic treatment failure.'],
          ['A short course of oral amoxicillin and discharge.', 'Amoxicillin does not treat Legionella and the patient is severely ill.'],
        ],
        ex: 'Legionnaires disease is treated with a fluoroquinolone or macrolide, plus supportive care and electrolyte correction. Excerpted regimens; local guidance may differ (Quantaray scenario 18).',
      },
    ],
    pearls: [
      'Pneumonia plus confusion, diarrhoea and low sodium after a hotel or spa stay: think Legionella (Quantaray scenario 18).',
      'Culture needs BCYE with L-cysteine and iron; urinary antigen is the rapid test for serogroup 1 (Quantaray scenario 18).',
      'Intracellularly active drugs (fluoroquinolone or macrolide) are required; beta-lactams fail (Quantaray scenario 18).',
    ],
    outcome: 'The urinary antigen returns positive the next morning. He improves within two days of therapy, the sodium corrects, his confusion clears and he is discharged to complete oral treatment. The hotel water system is sampled by public health.',
    outcomeLost: 'Beta-lactam monotherapy left the organism untouched. His hypoxia worsened, he needed high-flow oxygen and then ventilation, with a slow recovery.',
  },
  {
    n: 19,
    id: 'q19-tb-cavitary',
    title: 'Three Months of Cough and Weight Loss',
    organism: 'Mycobacterium tuberculosis',
    family: 'Mycobacteria',
    vignette: 'A 34-year-old man has three months of productive cough, two episodes of blood-streaked sputum, drenching night sweats, afternoon low-grade fever, and has lost 12 kg. He is thin and the chest film shows upper lobe cavitation.',
    locator: 'Phase 1 (chronic cough, weight loss, night sweats), Phase 2 (Ziehl-Neelsen, Lowenstein-Jensen), Phase 4 (quadruple therapy).',
    v: { hr: 100, bpSys: 112, bpDia: 70, rr: 22, temp: 38.1, spo2: 95 },
    presentation: {
      build: 'adult', ageYears: 34, skin: 'pale',
      cachexia: true,
      signs: [{ t: 'sweat' }],
      inspection: ['Thin man with hollow cheeks and loose clothing', 'Slight sweating, coughs into a tissue'],
      focus: [0, 1.0, 0.2],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Chronic cough with haemoptysis, weight loss and night sweats. What is the first priority?',
        c: ['Isolate him with airborne precautions and collect three sputum samples for acid-fast smear and culture before any treatment.', 'Airborne isolation protects staff and other patients from a possibly infectious case, and sputum collected before therapy is what makes the diagnosis.'],
        w: [
          ['Admit him to a shared open ward and start antibiotics for a chest infection.', 'A shared ward with an untreated cavitary case exposes others; airborne isolation comes first.'],
          ['Reassure and treat with an inhaled bronchodilator alone.', 'A three-month history with haemoptysis and cavitation is not simple bronchospasm.'],
        ],
        ex: 'Pulmonary disease in this picture presents with chronic cough, haemoptysis, night sweats, weight loss and afternoon fever, with upper lobe cavitation; respiratory isolation and sputum examination are the first steps (Quantaray scenario 19).',
      },
      {
        q: 'Which investigation set is correct?',
        c: ['Ziehl-Neelsen or auramine acid-fast smear of sputum, culture on Lowenstein-Jensen medium (slow-growing rough buff colonies), and nucleic acid amplification testing.', 'Acid-fast staining is fast but insensitive, culture is the reference and takes weeks, and molecular testing gives speed plus resistance information.'],
        w: [
          ['Gram stain showing Gram-positive cocci in clusters.', 'The organism does not stain reliably on Gram stain; acid-fast staining is required.'],
          ['A blood film for parasites and a stool culture.', 'Neither investigates a cavitary lung lesion with haemoptysis.'],
        ],
        ex: 'Diagnosis of the isolate: acid-fast bacilli on Ziehl-Neelsen stain (red rods on a blue background), culture on Lowenstein-Jensen medium, nucleic acid amplification, and drug-susceptibility testing (Quantaray scenario 19).',
      },
      {
        q: 'The smear shows acid-fast bacilli. What does the cavitation tell you about transmission?',
        c: ['Cavitary, smear-positive disease means high bacillary load in the sputum, so airborne droplet nuclei spread the organism to contacts who share the air.', 'Cavities shed large numbers of bacilli and the infection spreads by airborne droplet nuclei, so contact tracing is required.'],
        w: [
          ['Cavities mean the organism is only on the skin and spreads by direct touch.', 'Tuberculosis of the lung spreads by the airborne route, not by touch.'],
          ['Cavitation means the infection cannot be transmitted at all.', 'A cavitary smear-positive case is the most infectious form, the opposite of this statement.'],
        ],
        ex: 'Tuberculosis spreads by airborne droplet nuclei from a smear-positive cavitary case; close contacts are screened and latent infection treated where indicated (Quantaray scenario 19).',
      },
      {
        q: 'Which treatment plan is correct?',
        c: ['Quadruple therapy with rifampicin, isoniazid, pyrazinamide and ethambutol for the initial phase, then rifampicin plus isoniazid to complete the full course, with adherence support and monitoring.', 'Four drugs in the intensive phase cover the risk of resistance while the bacillary load falls; the continuation phase completes sterilisation and prevents relapse.'],
        w: [
          ['Ciprofloxacin monotherapy for two weeks.', 'Single-agent short therapy both fails and breeds resistance, the worst outcome in tuberculosis.'],
          ['Standard penicillin for ten days.', 'Penicillin has no role in treating tuberculosis.'],
        ],
        ex: 'Standard tuberculosis therapy is a rifampicin-isoniazid-pyrazinamide-ethambutol intensive phase followed by rifampicin-isoniazid, with directly observed adherence support and monitoring for hepatotoxicity. Excerpted regimen; national programmes and local guidance govern duration (Quantaray scenario 19).',
      },
    ],
    pearls: [
      'Chronic cough with night sweats, weight loss and upper lobe cavitation: isolate first, then examine sputum (Quantaray scenario 19).',
      'Acid-fast bacilli are red on a blue background; culture on Lowenstein-Jensen is slow but definitive (Quantaray scenario 19).',
      'Never treat tuberculosis with a single agent: four-drug initial therapy protects against resistance (Quantaray scenario 19).',
    ],
    outcome: 'Sputum converts to negative on repeated testing, the haemoptysis stops, he gains weight over three months and the cavity fibroses. Contacts are screened, adherence is supported and liver function is monitored.',
    outcomeLost: 'Treatment was incomplete and unsupervised. He returned six months later with a larger cavity, resistance on susceptibility testing and a longer, harder regimen ahead.',
  },
  {
    n: 20,
    id: 'q20-mac-hiv',
    title: 'Wasting, Diarrhoea and a Very Low CD4',
    organism: 'Mycobacterium avium complex (disseminated disease in advanced HIV)',
    family: 'Mycobacteria',
    vignette: 'A 41-year-old man with advanced HIV and a CD4 count of 22 cells per microlitre has weeks of high fever, night sweats, watery diarrhoea and severe weight loss. He is pale, with a haemoglobin of 6.5 g/dL, and the liver and spleen are enlarged.',
    locator: 'Phase 1 (advanced HIV with wasting and diarrhoea), Phase 2 (blood culture for acid-fast organisms, AFB smear, PCR), Phase 4 (macrolide-based combination).',
    v: { hr: 116, bpSys: 100, bpDia: 62, rr: 24, temp: 39.2, spo2: 95 },
    presentation: {
      build: 'adult', ageYears: 41, skin: 'pale',
      cachexia: true,
      signs: [{ t: 'sweat' }],
      inspection: ['Very thin man with sunken cheeks and loose skin', 'Pale conjunctivae, sweating'],
      focus: [0, 1.0, 0.15],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Advanced HIV with fever, wasting and diarrhoea. Which investigation path fits?',
        c: ['Blood culture for acid-fast organisms and stool studies, with CD4 count and viral load, and evaluation for other opportunistic infections before starting therapy.', 'In advanced HIV with systemic symptoms, a disseminated acid-fast infection is diagnosed from blood culture; the immune status guides prophylaxis and timing.'],
        w: [
          ['Start empirical antifungal therapy and skip cultures entirely.', 'Blind therapy without a diagnosis leaves the actual organism untreated and misses the blood culture that would find it.'],
          ['Treat as irritable bowel syndrome and arrange outpatient review.', 'Wasting, fever and severe anemia in advanced HIV is an opportunistic infection, not a functional bowel disorder.'],
        ],
        ex: 'Disseminated disease with this acid-fast organism occurs in advanced HIV (CD4 usually below 50), presenting with fever, night sweats, diarrhoea, wasting, anemia and hepatosplenomegaly (Quantaray scenario 20).',
      },
      {
        q: 'Which results confirm disseminated MAC?',
        c: ['A positive mycobacterial blood culture with acid-fast bacilli on smear, identified to species level by nucleic acid testing.', 'Blood culture is the key specimen for disseminated disease, with acid-fast staining and molecular identification.'],
        w: [
          ['A sputum Gram stain showing Gram-positive cocci in clusters.', 'Blood-borne mycobacterial disease is not diagnosed on a sputum Gram stain.'],
          ['Growth of a lactose-fermenting coliform in the urine.', 'A urinary coliform does not explain systemic wasting disease and is not the diagnosis here.'],
        ],
        ex: 'Identification of the isolate: blood culture for acid-fast organisms, acid-fast bacilli, nucleic acid amplification for species confirmation; the organism is ubiquitous in water and soil (Quantaray scenario 20).',
      },
      {
        q: 'Which combination is appropriate for disseminated MAC?',
        c: ['A macrolide-based combination, typically clarithromycin or azithromycin with ethambutol, adding rifabutin where indicated, together with antiretroviral therapy and attention to interactions.', 'Two effective agents prevent macrolide resistance; antiretroviral therapy restores immunity and is the lasting fix, but interactions (notably with rifamycins) must be managed.'],
        w: [
          ['Trimethoprim-sulfamethoxazole monotherapy.', 'That agent is used for Pneumocystis and toxoplasma prophylaxis, not for treating MAC.'],
          ['A single macrolide alone for three days.', 'Monotherapy selects macrolide resistance; combination therapy is required.'],
        ],
        ex: 'Disseminated MAC is treated with a macrolide plus ethambutol (with or without rifabutin), and antiretroviral therapy is started with attention to drug interactions and immune reconstitution. Prophylaxis is considered at very low CD4 counts. Excerpted regimen; local guidance may differ (Quantaray scenario 20).',
      },
      {
        q: 'What must be watched for after antiretroviral therapy starts?',
        c: ['Immune reconstitution inflammatory syndrome: worsening fever and lymphadenopathy as immunity returns, which is managed by treating the infection and continuing antiretrovirals with specialist input.', 'Restored immunity reacting to the existing antigen load produces apparent worsening; the response is to treat both, not to abandon therapy.'],
        w: [
          ['Immediate relapse of the mycobacterial infection requiring therapy to stop.', 'Stopping antiretrovirals removes the recovery that is causing the reaction and is not the usual approach.'],
          ['Nothing at all: opportunistic infection never changes once treated.', 'Immune reconstitution is a recognised, predictable event in advanced HIV.'],
        ],
        ex: 'Immune reconstitution inflammatory syndrome is a recognised complication when antiretroviral therapy is started with a high opportunistic antigen load; treatment continues with specialist management (Quantaray scenario 20).',
      },
    ],
    pearls: [
      'CD4 below 50 with fever, wasting and diarrhoea: get a mycobacterial blood culture (Quantaray scenario 20).',
      'MAC is treated with a macrolide plus ethambutol; monotherapy breeds resistance (Quantaray scenario 20).',
      'Watch for immune reconstitution after starting antiretrovirals, and check interactions with rifamycins (Quantaray scenario 20).',
    ],
    outcome: 'Blood culture confirms the organism, combination therapy begins with antiretroviral therapy, and the fever and diarrhoea settle over weeks. The haemoglobin climbs, his weight returns and he is monitored for immune reconstitution with specialist input.',
    outcomeLost: 'Without effective mycobacterial therapy the wasting continued. He was readmitted with sepsis and severe anemia needing transfusion and intensive support.',
  },
]

export const PART4 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const PART4_SPECS = specs

