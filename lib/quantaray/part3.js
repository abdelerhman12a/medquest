// Quantaray general bacteriology scenarios 11-15, authored as playable decision trees.
import { assemble } from './assemble.js'

const specs = [
  {
    n: 11,
    id: 'q11-hpylori-refractory-ulcer',
    title: 'Burning Epigastric Pain That Keeps Coming Back',
    organism: 'Helicobacter pylori',
    family: 'Curved Gram-negative bacilli',
    vignette: 'A 45-year-old man has months of burning epigastric pain that worsens between meals and wakes him at night, with fullness after eating. Two duodenal ulcers have already been seen on endoscopy, and simple acid suppression alone has not held.',
    locator: 'Phase 1 (chronic dyspepsia with recurrent duodenal ulcer), Phase 2 (urease test and biopsy), Phase 4 (eradication regimen).',
    v: { hr: 92, bpSys: 118, bpDia: 74, rr: 18, temp: 37.2, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 45, skin: 'pale',
      signs: [],
      posture: 'guarding-abdomen',
      inspection: ['Patient sits slightly hunched with a hand over the upper abdomen', 'Pale, tired appearance'],
      focus: [0, 1.0, 0.2],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Recurrent ulcers with pain that wakes him at night. What is the single most useful next step?',
        c: ['Test for H. pylori infection at endoscopy by taking antral biopsies for a rapid urease test and histology, avoiding acid suppression for a period before the test.', 'The organism is the cause of most duodenal ulcers, and finding it changes management from acid suppression alone to eradication.'],
        w: [
          ['Continue the same acid-suppressing drug indefinitely and stop investigating.', 'Symptom control without looking for the cause leaves an infected ulcer that will relapse.'],
          ['Arrange an immediate partial gastrectomy.', 'Surgery is a last resort for complications, not the first move in uninvestigated dyspepsia.'],
        ],
        ex: 'H. pylori colonises gastric mucosa and is strongly associated with chronic gastritis, duodenal ulcer and gastric carcinoma; diagnosis is by biopsy urease test, histology, culture, stool antigen or urea breath test (Quantaray scenario 11).',
      },
      {
        q: 'The antral biopsy turns bright magenta on the rapid urease test within minutes and curved rods are seen on the smear. Which description fits?',
        c: ['Spiral, curved Gram-negative rods with multiple sheathed polar flagella, microaerophilic, strongly urease-positive.', 'The sheathed polar flagella let it move through mucus, and its powerful urease splits urea to ammonia, which neutralises acid around it and turns the indicator.'],
        w: [
          ['Aerobic Gram-positive cocci in clusters with a positive catalase test.', 'That describes staphylococci; the biopsy shows curved Gram-negative rods.'],
          ['An acid-fast rod growing slowly on Lowenstein-Jensen medium.', 'Slow acid-fast growth describes mycobacteria, and the agent here is not acid-fast.'],
        ],
        ex: 'H. pylori: curved/spiral Gram-negative rod, multiple sheathed polar flagella, microaerophilic, oxidase- and catalase-positive, strongly urease-positive (Quantaray scenario 11).',
      },
      {
        q: 'Beyond the ulcer, which long-term risk makes eradication worth it?',
        c: ['Chronic gastritis progressing to gastric atrophy and gastric adenocarcinoma, plus mucosa-associated lymphoid tissue lymphoma.', 'The organism is classified as a gastric carcinogen; eradication reduces the risk of both adenocarcinoma and MALT lymphoma.'],
        w: [
          ['Rheumatic fever from cross-reacting antibodies.', 'That is a post-streptococcal complication, unrelated to gastric infection.'],
          ['Toxic shock from a superantigen toxin.', 'Toxic shock is a staphylococcal or streptococcal toxin syndrome, not H. pylori disease.'],
        ],
        ex: 'H. pylori is linked to chronic atrophic gastritis, gastric adenocarcinoma and MALT lymphoma, which is why eradication is recommended when the organism is found (Quantaray scenario 11).',
      },
      {
        q: 'What is the correct eradication plan?',
        c: ['A guideline triple regimen combining a proton pump inhibitor with two antibiotics (for example amoxicillin plus clarithromycin) for 10 to 14 days, then confirm eradication.', 'Acid suppression raises gastric pH so the antibiotics work, and two agents reduce the chance of resistance; eradication is confirmed afterwards.'],
        w: [
          ['A proton pump inhibitor alone for 8 weeks and no antibiotics.', 'Acid suppression alone controls symptoms but does not eradicate the organism, so the ulcer relapses.'],
          ['H2 blocker monotherapy for three days.', 'A short acid-suppression course neither heals the ulcer nor touches the infection.'],
        ],
        ex: 'Eradication combines a proton pump inhibitor with two antibiotics for 10 to 14 days, then confirms cure with a urea breath test or stool antigen test at least four weeks later. Excerpted regimen; local resistance patterns and guidelines may differ (Quantaray scenario 11).',
      },
    ],
    pearls: [
      'Duodenal ulcer disease: always test for H. pylori, and confirm eradication after treatment (Quantaray scenario 11).',
      'Urease splits urea to ammonia, which protects the organism in acid and drives the rapid urease test (Quantaray scenario 11).',
      'Untreated infection risks atrophic gastritis, gastric adenocarcinoma and MALT lymphoma (Quantaray scenario 11).',
    ],
    outcome: 'He completes the full course, the night pain stops within a week, and a repeat urease breath test four weeks after treatment is negative. The ulcer is healed at follow-up endoscopy.',
    outcomeLost: 'Acid suppression alone left the infection in place. The ulcer bled, he presented with melaena and needed endoscopic haemostasis and transfusion.',
  },
  {
    n: 12,
    id: 'q12-pseudomonas-burn-sepsis',
    title: 'Blue-Green Discharge Under a Burn Dressing',
    organism: 'Pseudomonas aeruginosa',
    family: 'Non-fermenting Gram-negative bacilli',
    vignette: 'A patient in a burn unit with 35% mixed-depth burns has swinging temperatures, up to 39.5 C then down to 35.2 C, with fast breathing. Under the dressing the wound surface carries a blue-green purulent discharge with a sweet, grape-like smell.',
    locator: 'Phase 1 (burn wound sepsis), Phase 2 (culture and pigments), Phase 4 (combination therapy for a resistant non-fermenter).',
    v: { hr: 132, bpSys: 92, bpDia: 54, rr: 30, temp: 39.5, spo2: 92 },
    presentation: {
      build: 'adult', ageYears: 34, skin: 'flushed',
      signs: [{ t: 'burn-blue-green' }, { t: 'sweat' }],
      inspection: ['Burn surface with blue-green staining', 'Sweating, restless, breathing fast'],
      focus: [-0.3, 0.9, 0.4],
    },
    st: [
      {
        q: 'What is the first priority in a burn patient with swinging temperatures and tachypnoea?',
        c: ['Assess for sepsis and shock, secure cultures from blood and wound, and start fluid resuscitation and wound care while empiric broad-spectrum Gram-negative cover is prepared.', 'Burn wound sepsis is the leading cause of death in major burns; resuscitation, source sampling and early appropriate antibiotics act together.'],
        w: [
          ['Change the dressing and send him home on oral antibiotics.', 'A burn patient with swinging temperatures and hypoxia is septic and cannot be managed at home.'],
          ['Wait for the wound culture before doing anything else.', 'Supportive care and resuscitation cannot wait for a culture; cultures are taken during resuscitation.'],
        ],
        ex: 'The non-fermenting rod colonises burn wounds and causes invasive burn wound sepsis with ecthyma gangrenosum and bacteraemia; blood and wound cultures plus resuscitation are the first steps (Quantaray scenario 12).',
      },
      {
        q: 'The wound culture grows a non-fermenting Gram-negative rod. Which findings identify it?',
        c: ['Obligate aerobe, oxidase-positive, non-fermenting, growing at 42 C, with diffusible pyocyanin (blue-green) and pyoverdin (yellow-green) pigments on cetrimide agar.', 'Pyocyanin and pyoverdin are the pigments behind the blue-green colour and fluorescence; oxidase positivity and growth at 42 C separate it from other non-fermenters.'],
        w: [
          ['Lactose-fermenting, oxidase-negative, non-motile, mucoid colonies.', 'Mucoid lactose fermentation is Klebsiella; the agent here does not ferment lactose and is motile.'],
          ['Gram-positive cocci in chains that are bacitracin-sensitive.', 'That is a streptococcus; the isolate is a Gram-negative rod.'],
        ],
        ex: 'Pseudomonas aeruginosa: obligate aerobic Gram-negative rod, oxidase-positive, non-fermenting, motile by a single polar flagellum, pyocyanin and pyoverdin pigments on cetrimide agar, growth at 42 C, grape-like odour (Quantaray scenario 12).',
      },
      {
        q: 'Why is this organism so hard to treat in a burn unit?',
        c: ['It is intrinsically resistant to many agents through low outer-membrane permeability, efflux pumps and beta-lactamases, and it forms biofilms on wound surfaces and tubing.', 'Intrinsic and acquired resistance plus biofilm formation means single agents fail and unit outbreaks are common.'],
        w: [
          ['It has a polysaccharide capsule that neutralises all antibiotics.', 'Capsules aid invasion, but the practical problem is permeability, efflux, enzymes and biofilms.'],
          ['It is an obligate anaerobe that survives only without oxygen.', 'Pseudomonas is an obligate aerobe that grows readily at room temperature and at 42 C.'],
        ],
        ex: 'Pseudomonas resistance comes from low outer membrane permeability, efflux pumps, inducible beta-lactamases and biofilm formation; it survives in moist reservoirs such as sinks, taps and ventilators (Quantaray scenario 12).',
      },
      {
        q: 'Which treatment plan fits burn wound sepsis with this isolate?',
        c: ['Two agents with anti-pseudomonal activity (for example an anti-pseudomonal penicillin with a beta-lactamase inhibitor plus an aminoglycoside) at appropriate doses, with aggressive wound debridement, topical agents and infection control.', 'Synergy between cell-wall active agent and aminoglycoside plus surgical removal of the infected eschar is what controls burn sepsis.'],
        w: [
          ['Ampicillin-sulbactam or ceftriaxone alone.', 'Neither covers Pseudomonas reliably; the organism is intrinsically resistant to these agents.'],
          ['Topical antifungal cream and no systemic therapy.', 'This is bacterial sepsis; topical antifungal therapy does nothing and sepsis needs systemic treatment.'],
        ],
        ex: 'Anti-pseudomonal therapy is chosen in combination and adjusted to susceptibilities, together with debridement, topical antimicrobials, and strict contact precautions with surveillance of water sources. Excerpted regimens; local protocols may differ (Quantaray scenario 12).',
      },
    ],
    pearls: [
      'Blue-green wound discharge and a grape-like smell in a burn patient means Pseudomonas until proven otherwise (Quantaray scenario 12).',
      'Pseudomonas is oxidase-positive, non-fermenting, grows at 42 C and produces pyocyanin and pyoverdin (Quantaray scenario 12).',
      'Biofilms, efflux pumps and beta-lactamases make combination therapy plus debridement the rule (Quantaray scenario 12).',
    ],
    outcome: 'Cultures from blood and wound both grow the organism, and the susceptibility report supports the empiric pair. Debridement clears the blue-green eschar, new pink granulation appears within a week, and he is transferred to the ward for grafting.',
    outcomeLost: 'The wound kept the infection and the bloodstream was seeded. He developed septic shock with a rising lactate and needed vasopressors and ventilation in intensive care.',
  },
  {
    n: 13,
    id: 'q13-acinetobacter-vap',
    title: 'A Ventilated Patient Getting Worse',
    organism: 'Acinetobacter baumannii (extensively drug-resistant ventilator-associated pneumonia)',
    family: 'Non-fermenting Gram-negative bacilli',
    vignette: 'A patient on day 12 of mechanical ventilation develops new fever of 39.1 C, needs a much higher inspired oxygen fraction, and has abundant thick purulent secretions suctioned from the endotracheal tube. The chest film shows a new infiltrate.',
    locator: 'Phase 1 (ventilator-associated pneumonia), Phase 2 (endotracheal aspirate), Phase 4 (resistance-guided therapy).',
    v: { hr: 128, bpSys: 100, bpDia: 60, rr: 28, temp: 39.1, spo2: 90 },
    presentation: {
      build: 'adult', ageYears: 61, skin: 'pale',
      signs: [{ t: 'sweat' }],
      inspection: ['Sedated patient on a ventilator with a thick secretion trail', 'Flushed, sweating face'],
      focus: [0, 1.05, 0.2],
    },
    st: [
      {
        q: 'New fever and falling oxygenation on day 12 of ventilation. What is the correct first step?',
        c: ['Suction and send endotracheal aspirate for Gram stain and culture, take blood cultures, and optimise ventilation and oxygenation while empiric therapy is chosen for the local unit flora.', 'A new infiltrate after 48 hours of ventilation is ventilator-associated pneumonia; the aspirate gives the organism and the unit antibiogram guides the empiric choice.'],
        w: [
          ['Assume it is a drug fever and change nothing.', 'New infiltrate, purulent secretions and hypoxia point to pneumonia, not drug fever.'],
          ['Extubate immediately with no assessment and no cultures.', 'Extubation without a plan or cultures leaves an unstable patient and no diagnosis.'],
        ],
        ex: 'Ventilator-associated pneumonia is pneumonia arising more than 48 hours after intubation, and non-fermenting Gram-negative bacilli such as Acinetobacter and Pseudomonas dominate in intensive care (Quantaray scenario 13).',
      },
      {
        q: 'The endotracheal aspirate Gram stain is reported. Which description matches Acinetobacter?',
        c: ['Plump coccobacillary Gram-negative cells that can be mistaken for neisseria, non-motile, oxidase-negative, non-fermenting, growing on MacConkey.', 'The plump coccobacilli and diplococcus-like pairs mislead, but oxidase negativity and non-motility separate it from Neisseria and Pseudomonas.'],
        w: [
          ['Gram-negative diplococci that are oxidase-positive and grow on chocolate agar.', 'Oxidase-positive diplococci describe Neisseria, and that is exactly the pitfall the morphology creates.'],
          ['Spore-forming Gram-positive bacilli with a positive catalase test.', 'The agent in this case is Gram-negative, non-sporing and oxidase-negative.'],
        ],
        ex: 'Acinetobacter baumannii: plump Gram-negative coccobacilli, non-motile, oxidase-negative, non-fermenting, often mistaken for Neisseria on smear, with extensive drug resistance in intensive care units (Quantaray scenario 13).',
      },
      {
        q: 'The isolate is reported as extensively drug resistant, resistant to carbapenems. Which factor explains this in the unit?',
        c: ['Carbapenemase production combined with membrane permeability changes and efflux, selected by broad-spectrum exposure, with the organism surviving for long periods on dry surfaces and equipment.', 'Acinetobacter survives desiccation on surfaces and shared equipment and accumulates resistance genes, which is why outbreaks track contaminated items and hands.'],
        w: [
          ['It is a strict anaerobe that dies within seconds on dry surfaces.', 'Acinetobacter is an obligate aerobe that survives drying for days, the opposite of this statement.'],
          ['It resists because it lacks a cell wall entirely.', 'A wall-less organism is Mycoplasma; Acinetobacter has an outer membrane and resists by enzymes and permeability.'],
        ],
        ex: 'Extensively drug-resistant Acinetobacter is selected by broad-spectrum antibiotic pressure and spreads on contaminated surfaces and equipment; contact precautions and environmental cleaning are essential (Quantaray scenario 13).',
      },
      {
        q: 'What is the correct plan when the isolate is resistant to carbapenems?',
        c: ['Targeted therapy from the susceptibility report: a polymyxin, high-dose sulbactam or tigecycline (with attention to achievable blood levels), plus source control of secretions and infection-control measures.', 'Resistance leaves few options, so therapy follows the report, doses are optimised and a polymyxin or tigecycline route is used with the limits of each drug in mind.'],
        w: [
          ['Standard ceftriaxone monotherapy as in the community.', 'The isolate is reported resistant; a third-generation cephalosporin will not work.'],
          ['Stop all antibiotics and observe, since resistance means nothing will help.', 'Untreated ventilator-associated pneumonia is fatal; an agent with reported activity plus source control is the plan.'],
        ],
        ex: 'Treatment of extensively drug-resistant Acinetobacter pneumonia relies on the susceptibility report, with polymyxins, high-dose sulbactam, tigecycline or newer agents, plus infection control. Excerpted regimens; local protocols and drug availability differ (Quantaray scenario 13).',
      },
    ],
    pearls: [
      'Plump Gram-negative coccobacilli that look like neisseria on a ventilated patient: check oxidase and motility (Quantaray scenario 13).',
      'Acinetobacter survives drying on surfaces and equipment, so outbreaks follow shared items and hands (Quantaray scenario 13).',
      'Carbapenem-resistant isolates are treated from the susceptibility report, not with empiric cephalosporins (Quantaray scenario 13).',
    ],
    outcome: 'The susceptibility report supports one of the few remaining options. Secretions thin, the oxygen requirement falls, he is weaned to pressure support and extubated on day 19. The unit screens shared equipment and reinforces hand hygiene.',
    outcomeLost: 'A mismatch between the empiric drug and the resistance profile let the pneumonia progress; he developed a lung abscess and multi-organ dysfunction on the intensive care unit.',
  },
  {
    n: 14,
    id: 'q14-hib-epiglottitis',
    title: 'A Child Sitting Forward, Drooling',
    organism: 'Haemophilus influenzae type b (acute epiglottitis)',
    family: 'Fastidious Gram-negative coccobacilli',
    vignette: 'A 3-year-old who has had no Hib vaccination arrives in distress, sitting forward with the neck extended, drooling and unable to swallow. He has a fever of 39.9 C, inspiratory stridor and a muffled voice. The lateral neck film shows a thumbprint sign.',
    locator: 'Phase 1 (tripod posture, drooling, stridor), Phase 2 (chocolate agar, X and V factors), Phase 4 (airway first).',
    v: { hr: 152, bpSys: 96, bpDia: 62, rr: 40, temp: 39.9, spo2: 89 },
    presentation: {
      build: 'child', ageYears: 3, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      face: 'open-mouth-membrane',
      // Epiglottitis: he sits forward propped on his hands and refuses to lie
      // down, so the bedside model must be posed upright, never supine.
      posture: 'tripod',
      inspection: ['Child sitting forward on his hands, neck extended, mouth open and drooling', 'Flushed, distressed, refusing to lie down'],
      focus: [0, 1.15, 0.15],
    },
    st: [
      {
        q: 'He is drooling, stridulous and sitting forward. What is the first action?',
        c: ['Do not examine the throat, do not lie him flat and do not upset him: keep him upright on the lap of a parent, give oxygen, and call for senior airway and anaesthetic help immediately.', 'The obstructed supraglottis can close completely if the child is distressed; a tongue depressor or forced examination can kill the child.'],
        w: [
          ['Press the tongue down with a depressor to look at the epiglottis.', 'A direct throat examination in suspected epiglottitis can precipitate complete airway obstruction and death.'],
          ['Lay him flat for a full examination and blood sampling.', 'Lying a child with critical upper airway obstruction flat can obstruct the airway; keep him upright.'],
        ],
        ex: 'Acute epiglottitis presents with high fever, sore throat, drooling, muffled voice, stridor and the tripod posture; the throat must not be examined before the airway is secured (Quantaray scenario 14).',
      },
      {
        q: 'Which laboratory requirement identifies the cause?',
        c: ['A fastidious organism needing both X factor (haem) and V factor (NAD), growing on chocolate agar, showing satellitism around a staphylococcal streak on blood agar.', 'Needing both factors on chocolate agar is characteristic; satellitism is the visible demonstration of the V factor requirement.'],
        w: [
          ['Growth on plain nutrient agar at room temperature within a day.', 'The organism does not grow on simple media; it needs the enriched chocolate agar and both factors.'],
          ['A non-motile lactose fermenter on MacConkey with pink colonies.', 'MacConkey selects Gram-negative enteric rods; this fastidious coccobacillus does not grow on it.'],
        ],
        ex: 'Haemophilus influenzae: Gram-negative coccobacillus requiring X and V factors, grows on chocolate agar, satellitism round staphylococcal colonies, encapsulated strains typed a to f (Quantaray scenario 14).',
      },
      {
        q: 'The child is intubated and stable. Why was the capsule the key virulence factor here?',
        c: ['The type b polyribosylribitol phosphate capsule resists phagocytosis, allowing bacteraemia and invasive disease such as epiglottitis and meningitis.', 'The capsule is the invasive factor; that is exactly what the conjugate vaccine targets, which is why the disease is now rare where Hib vaccine is routine.'],
        w: [
          ['A capsule that secretes an exotoxin paralysing the vocal cords.', 'The capsule is antiphagocytic; it does not secrete a neurotoxin.'],
          ['An IgA protease that digests the epiglottis directly.', 'IgA protease helps mucosal colonisation; it does not digest cartilage.'],
        ],
        ex: 'The PRP capsule is the virulence factor allowing invasive Hib disease; the protein-conjugated PRP vaccine prevents it (Quantaray scenario 14).',
      },
      {
        q: 'With the airway secured, what is the correct definitive management?',
        c: ['Intravenous third-generation cephalosporin, airway and ventilation support in a high-dependency setting, and rifampicin prophylaxis for household contacts plus notification and catch-up vaccination.', 'The airway is the emergency, then a cephalosporin clears the organism, and chemoprophylaxis plus immunisation protects contacts.'],
        w: [
          ['Oral macrolide and discharge once the fever settles.', 'Oral therapy and early discharge ignore the airway risk and the invasive nature of the infection.'],
          ['Emergency tracheostomy as the first-line airway step for every child.', 'Intubation in theatre with surgical backup is the planned route; tracheostomy is the rescue step if intubation fails.'],
        ],
        ex: 'Hib epiglottitis is managed by securing the airway first (intubation in an operating theatre with surgical backup), then intravenous cephalosporin, with rifampicin prophylaxis for contacts and Hib vaccination as prevention. Excerpted regimens; local protocols may differ (Quantaray scenario 14).',
      },
    ],
    pearls: [
      'Drooling, tripod posture and stridor: never examine the throat before the airway is secured (Quantaray scenario 14).',
      'H. influenzae needs both X and V factors on chocolate agar; satellitism shows the V requirement (Quantaray scenario 14).',
      'The type b PRP capsule drives invasive disease, and the conjugate vaccine prevents it (Quantaray scenario 14).',
    ],
    outcome: 'The airway is secured in theatre, the epiglottis is seen to be cherry-red and swollen, and intravenous therapy begins. He is extubated on day 3 with a clear voice and no stridor, and the family is offered catch-up Hib vaccination and prophylaxis.',
    outcomeLost: 'The airway was lost during manipulation. He arrested from complete obstruction and required emergency surgical airway access and prolonged ventilation.',
  },
  {
    n: 15,
    id: 'q15-chancroid-hducreyi',
    title: 'Painful Genital Ulcers and a Swollen Groin',
    organism: 'Haemophilus ducreyi (chancroid)',
    family: 'Fastidious Gram-negative coccobacilli',
    vignette: 'A 27-year-old man presents with several extremely painful genital ulcers with soft, ragged, undermined edges and a purulent base, together with a painful, swollen, tender inguinal node on the right that feels fluctuant.',
    locator: 'Phase 1 (painful soft ulcer with bubo), Phase 2 (Gram stain of exudate), Phase 4 (single-dose therapy).',
    v: { hr: 96, bpSys: 120, bpDia: 76, rr: 18, temp: 37.6, spo2: 98 },
    presentation: {
      build: 'adult', ageYears: 27, skin: 'flushed',
      signs: [],
      inspection: ['Patient walks with a wide-based gait and sits carefully', 'Tender swelling in the right groin'],
      focus: [0, 0.95, 0.2],
    },
    deterioratesOnError: false,
    st: [
      {
        q: 'Which features separate this ulcer from the classic painless chancre of syphilis?',
        c: ['Painful, multiple, soft ulcers with ragged undermined edges and a purulent base, with a painful fluctuant bubo, rather than a single painless indurated ulcer.', 'Chancroid is painful and soft with a tender bubo; the syphilitic chancre is painless, indurated and single with rubbery non-tender nodes.'],
        w: [
          ['A single painless hard ulcer with a clean base and rubbery nodes.', 'That description is primary syphilis; it is the opposite of the picture here.'],
          ['A painless vesicle that ruptures into a cluster of shallow ulcers.', 'Grouped vesicles suggest herpes simplex, not this painful undermined ulcer.'],
        ],
        ex: 'Chancroid: painful, soft, non-indurated ulcers with ragged undermined edges and purulent base, plus tender suppurative inguinal lymphadenopathy; it is a genital ulcer disease that also facilitates HIV transmission (Quantaray scenario 15).',
      },
      {
        q: 'Which specimen and finding confirm the cause?',
        c: ['Exudate from the ulcer base (or bubo aspirate) showing small pleomorphic Gram-negative coccobacilli in parallel chains like a school of fish or railroad tracks.', 'The chaining pattern on Gram stain from ulcer exudate is the classic direct clue; the organism is fastidious and needs special media.'],
        w: [
          ['Dark-ground microscopy showing motile spiral organisms.', 'Spiral motility describes treponemes in syphilis, which is the differential to exclude.'],
          ['A Gram stain showing large Gram-positive rods with spores.', 'Spore-forming Gram-positive rods describe clostridia or bacilli, not this coccobacillus.'],
        ],
        ex: 'The agent: small pleomorphic Gram-negative coccobacillus in chains on Gram stain of ulcer exudate, requires X factor and enriched media with vancomycin for culture (Quantaray scenario 15).',
      },
      {
        q: 'Which two other causes of genital ulceration must be considered and tested for?',
        c: ['Syphilis (serology, dark-ground) and herpes simplex (PCR or vesicle swab), with HIV testing offered to everyone with a genital ulcer.', 'Ulcers overlap clinically, more than one infection can coexist, and any genital ulcer raises the risk of HIV transmission.'],
        w: [
          ['Only candidiasis, which is the sole cause of genital ulcers.', 'Candidiasis causes itching and discharge, not undermined ulcers, and it is not the sole cause.'],
          ['Only chlamydia, which never coexists with another ulcer disease.', 'Coinfection is common and chlamydia does not explain an ulcer with a bubo.'],
        ],
        ex: 'Genital ulcer differential: syphilis, chancroid, herpes, lymphogranuloma venereum and donovanosis; test for HIV and other sexually transmitted infections at the same visit (Quantaray scenario 15).',
      },
      {
        q: 'What is the correct treatment?',
        c: ['A single oral dose of azithromycin (or single intramuscular ceftriaxone), aspiration of a fluctuant bubo rather than incision, partner treatment, and safer-sex advice.', 'Single-dose regimens are effective and adherence-friendly; a bubo is aspirated through intact skin because incision leaves a sinus that will not heal.'],
        w: [
          ['Single intramuscular benzathine penicillin as for primary syphilis.', 'Benzathine penicillin treats syphilis; it is not the recommended therapy for chancroid.'],
          ['Incision and drainage of the bubo with no antimicrobial therapy.', 'Incision creates a chronic sinus; the bubo should be aspirated and the infection treated.'],
        ],
        ex: 'Chancroid responds to single-dose azithromycin or ceftriaxone, with bubo aspiration and partner treatment. Excerpted regimens; local guidance and resistance patterns differ (Quantaray scenario 15).',
      },
    ],
    pearls: [
      'Painful, soft, undermined ulcers with a tender fluctuant bubo point to chancroid; syphilis is painless and indurated (Quantaray scenario 15).',
      'Gram stain of ulcer exudate shows chains of coccobacilli like railroad tracks (Quantaray scenario 15).',
      'Aspirate a bubo, do not incise it, and test every ulcer patient for HIV and syphilis (Quantaray scenario 15).',
    ],
    outcome: 'The ulcer pain settles within 48 hours and the ulcers re-epithelialise over a week; the bubo is aspirated and resolves. Serology for syphilis and HIV is negative at baseline and repeated at the appropriate interval, and his partner is treated.',
    outcomeLost: 'The ulcer was treated as syphilis. The bubo was incised, the wound broke down into a chronic discharging sinus, and he returned twice before the correct diagnosis was made.',
  },
]

export const PART3 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const PART3_SPECS = specs

