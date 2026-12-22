// Quantaray general bacteriology scenarios 6-10, authored as playable decision trees.
// Source order follows the student-supplied PDF exactly:
//   6 Complicated UTI and Proteus mirabilis staghorn calculus
//   7 Salmonella enterica serovar Typhi (enteric fever)
//   8 Vibrio cholerae epidemic cholera
//   9 Vibrio vulnificus necrotising wound infection and sepsis
//  10 Campylobacter jejuni acute enterocolitis
import { assemble } from './assemble.js'

const specs = [
  {
    n: 6,
    id: 'q06-proteus-staghorn-calculus',
    title: 'Recurrent Flank Pain With Foul-Smelling Urine',
    organism: 'Proteus mirabilis (struvite staghorn calculus)',
    family: 'Enterobacteriaceae',
    vignette: 'A 48-year-old woman with a third episode of right flank pain in a year presents with fever, haematuria, dysuria and persistently foul-smelling urine. Her right costovertebral angle is tender and her temperature is 38.4 C.',
    locator: 'Phase 1 (clinical presentation), Phase 2 (urinalysis, culture and imaging), Phase 3 (wrong versus correct intervention), Result (stabilisation).',
    v: { hr: 104, bpSys: 116, bpDia: 70, rr: 20, temp: 38.4, spo2: 96 },
    presentation: {
      build: 'adult', ageYears: 48, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Right costovertebral angle tenderness', 'Cloudy, foul-smelling urine in the catheter bag'],
      focus: [0, 1.0, 0.1],
    },
    st: [
      {
        q: 'A 48-year-old woman with a third episode of right flank pain in a year is febrile at 38.4 C. What does she need first?',
        c: ['Treat this as a complicated urinary tract infection: sepsis screen, urine culture before antibiotics, and imaging of the renal tract to look for obstruction or stone.', 'Fever with flank pain means the infection has reached the kidney, and a third episode in a year raises the question of a stone. Upper tract infection with an obstructing stone is complicated disease and is assessed and treated as such from the start.'],
        w: [
          ['Prescribe a three-day oral course for uncomplicated cystitis and send her home.', 'Fever with flank pain and a third recurrence is not simple cystitis. A short oral course that misses an obstructing stone risks pyonephrosis.'],
          ['Give one dose of antibiotic and repeat the urine test only if symptoms persist.', 'Symptoms alone cannot exclude obstruction. Imaging and a culture are needed now, not after a trial of therapy fails.'],
        ],
        ex: 'A complicated urinary tract infection is infection with a structural or functional abnormality of the tract, here a presumed upper tract stone. Culture and imaging go with the antibiotics (Quantaray scenario 6).',
      },
      {
        q: 'Which investigations confirm the cause and the complication?',
        c: ['Urinalysis with urine pH and microscopy, urine culture on blood agar and MacConkey, and a non-contrast CT of the renal tract.', 'Alkaline urine with triple phosphate crystals points to a urease splitter, and CT shows the stone burden and any obstruction.'],
        w: [
          ['Repeat the urine dipstick alone and start empirical treatment.', 'A dipstick will not identify the organism, the urinary pH or the stone, and empirical treatment without a culture loses the sensitivity.'],
          ['Blood cultures only, and defer urine testing until the fever settles.', 'The urine is the source. Blood cultures without urine culture and imaging will identify neither the organism nor the obstruction.'],
        ],
        ex: 'Urine pH above 7 with triple phosphate crystals, swarming growth on blood agar, pale non-lactose-fermenting colonies on MacConkey, a strongly positive urease test, and CT showing a staghorn calculus (Quantaray scenario 6).',
      },
      {
        q: 'Which organism and complication explain this picture?',
        c: ['A urease-producing Gram-negative rod with a struvite staghorn calculus, causing obstructive complicated pyelonephritis.', 'Urease splits urea to ammonia, alkalinising the urine so struvite precipitates. The stone that forms then shelters the organism from antibiotics and keeps the infection coming back.'],
        w: [
          ['A lactose-fermenting coliform causing uncomplicated cystitis.', 'This is upper tract disease with a stone. A lactose fermenter does not explain the alkaline urine, the triple phosphate crystals or the swarming growth.'],
          ['A Gram-positive skin coccus causing simple urethritis.', 'The Gram stain, oxidase and urease pattern and the calculus all point to a Gram-negative rod, not a skin coccus.'],
        ],
        ex: 'Proteus mirabilis: swarming motility on blood agar, pale non-lactose-fermenting colonies on MacConkey, urease positive, alkaline urine with triple phosphate crystals, and a struvite staghorn calculus (Quantaray scenario 6).',
      },
      {
        q: 'How is she treated?',
        c: ['IV ceftriaxone, or ciprofloxacin guided by the culture, with urological removal of the stone, percutaneous nephrolithotomy for a staghorn calculus, then stone prevention and follow-up cultures.', 'The antibiotic clears the planktonic organisms and stops urease production; the stone itself has to be removed physically because it harbours the residual bacterial foci.'],
        w: [
          ['Oral urinary acidifying agents such as ascorbic acid, with no systemic antibiotic and no urology referral.', 'Acidifying the urine cannot undo the ammonia the organism keeps producing. Without antibiotics and stone removal the calculus grows, obstruction completes and pyonephrosis follows.'],
          ['Oral cephalexin alone, with imaging deferred until she fails to improve.', 'A single oral agent does not clear an obstructed infected system, and deferring imaging delays the stone removal the case needs.'],
        ],
        ex: 'Infected staghorn calculus is treated with systemic antibiotics plus surgical clearance, PCNL, and then stone prevention with follow-up urine cultures (Quantaray scenario 6).',
      },
    ],
    pearls: [
      'Recurrent flank pain with fever, alkaline urine and triple phosphate crystals means a urease splitter and a struvite stone (Quantaray scenario 6).',
      'Proteus swarms on blood agar, is a pale non-lactose fermenter on MacConkey and is strongly urease positive (Quantaray scenario 6).',
      'An infected staghorn calculus needs antibiotics and stone removal: antibiotics alone cannot clear the stone matrix (Quantaray scenario 6).',
    ],
    outcome: 'Her fever settles on IV ceftriaxone, the staghorn stone is cleared at percutaneous nephrolithotomy, the urine pH returns to 6.0 and follow-up cultures are sterile.',
    outcomeLost: 'She was treated without source control. The calculus kept growing, the kidney became an obstructed pus-filled system and she progressed to urosepsis.',
  },
  {
    n: 7,
    id: 'q07-salmonella-typhi-enteric-fever',
    title: 'A Step-Ladder Fever After Travel',
    organism: 'Salmonella enterica serovar Typhi (enteric fever)',
    family: 'Enterobacteriaceae',
    vignette: 'A 27-year-old man returns from South Asia ten days ago with a week of fever that has climbed daily to 40.0 C, headache, abdominal pain and constipation. He is flushed, his pulse is only 96 despite the fever, his liver and spleen are tender, and faint blanching rose spots are visible on the upper abdomen.',
    locator: 'Phase 1 (clinical presentation), Phase 2 (culture timing and Widal), Phase 3 (wrong versus correct intervention), Result (stabilisation).',
    v: { hr: 96, bpSys: 112, bpDia: 68, rr: 20, temp: 39.6, spo2: 96 },
    presentation: {
      build: 'adult', ageYears: 27, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Faint blanching rose spots on the upper abdomen', 'Tender hepatosplenomegaly'],
      focus: [0, 1.0, 0.1],
    },
    st: [
      {
        q: 'A returning traveller has had a week of step-ladder fever to 40 C with abdominal pain and constipation. What comes first?',
        c: ['A full sepsis assessment with a travel and food history, examination for rose spots and organomegaly, and blood cultures drawn before any antibiotic.', 'Fever in a returning traveller is a problem with a deadline. Cultures taken before the first dose are what make the diagnosis, and the abdominal findings decide how closely he is watched for a complication.'],
        w: [
          ['Treat it as a self-limited viral illness and review him in a week.', 'A week of rising fever after travel is not a viral illness. Delay risks intestinal perforation and haemorrhage.'],
          ['Start oral antibiotics immediately and send no cultures because the fever is already a week old.', 'Cultures come first. A week of bacteraemia is exactly when blood culture has its highest yield, and blind oral therapy can sterilise it.'],
        ],
        ex: 'Enteric fever is a clinical diagnosis supported by blood culture in the first week, and cultures are taken before antibiotics (Quantaray scenario 7).',
      },
      {
        q: 'Which investigations, and in which order?',
        c: ['Blood cultures now, when they have their highest yield, with stool culture and Widal in the second week and urine culture in the third, plus a full blood count and liver tests.', 'The rule of weeks is what makes the work-up efficient: week 1 blood, week 2 stool and Widal, week 3 urine.'],
        w: [
          ['Widal alone this week as the diagnostic test.', 'Widal is unreliable in the first week and can be falsely positive after vaccination or previous infection. It is a second week test and never replaces culture.'],
          ['Stool culture alone, because the organism is shed in stool from day one.', 'Stool culture becomes positive later in the illness. In the first week blood culture is the test that yields the organism.'],
        ],
        ex: 'Rule of weeks: week 1 blood, week 2 stool and Widal, week 3 urine. On Salmonella-Shigella agar the colonies are pale with black centres from hydrogen sulphide production (Quantaray scenario 7).',
      },
      {
        q: 'What is the diagnosis and the mechanism behind the fever pattern?',
        c: ['Salmonella Typhi causing enteric fever, with the organism replicating inside mononuclear phagocytes and spreading through the reticuloendothelial system.', 'It invades the Peyer patches through M cells, survives inside macrophages and seeds the liver, spleen and bone marrow, which is why the fever steps up daily and the spleen becomes tender.'],
        w: [
          ['Non-typhoidal Salmonella gastroenteritis needing no antibiotic.', 'Non-typhoidal disease is a self-limited diarrhoeal illness. This is a week of sustained bacteraemia with rose spots and organomegaly.'],
          ['Malaria, to be treated with an antimalarial and no cultures.', 'Malaria can look similar, but the step-ladder fever, rose spots, constipation and relative bradycardia fit enteric fever. Blood film and cultures both belong in the work-up.'],
        ],
        ex: 'Salmonella Typhi: motile Gram-negative bacillus, pale non-lactose-fermenting colonies, black-centred colonies on Salmonella-Shigella agar from hydrogen sulphide, rising anti-O and anti-H titres by week 2 (Quantaray scenario 7).',
      },
      {
        q: 'How is he treated?',
        c: ['IV ceftriaxone, or azithromycin guided by sensitivity and local resistance, with supportive care and monitoring for intestinal perforation or haemorrhage.', 'Third generation cephalosporins reach the intracellular niche and clear the bacteraemia; the abdominal watch matters because the ileum can perforate in the third week.'],
        w: [
          ['Oral penicillin V, since the fever is still non-specific.', 'Penicillin V does not cross the Gram-negative outer membrane and does not concentrate inside reticuloendothelial macrophages, so the infection progresses to Peyer patch necrosis and perforation.'],
          ['An antidiarrhoeal plus observation without antibiotics.', 'Slowing the bowel does not treat bacteraemia and can make the course worse. Antibiotics are required.'],
        ],
        ex: 'Enteric fever is treated with a third generation cephalosporin or a macrolide guided by sensitivity, with vigilance for ileal perforation and haemorrhage, then follow-up for relapse and chronic carriage (Quantaray scenario 7).',
      },
    ],
    pearls: [
      'A step-ladder fever with relative bradycardia, constipation and rose spots in a returning traveller is enteric fever (Quantaray scenario 7).',
      'Culture timing follows the rule of weeks: week 1 blood, week 2 stool and Widal, week 3 urine (Quantaray scenario 7).',
      'Untreated enteric fever necroses the Peyer patches and can perforate the ileum in the third week (Quantaray scenario 7).',
    ],
    outcome: 'He defervesces over four to five days on IV ceftriaxone, repeat blood cultures are sterile and no intestinal complication appears. He is followed up for relapse and chronic carriage.',
    outcomeLost: 'The bacteraemia went untreated. Necrotic Peyer patches ulcerated, the ileum perforated and he developed faecal peritonitis needing emergency surgery.',
  },
  {
    n: 8,
    id: 'q08-vibrio-cholerae-rice-water',
    title: 'Rice-Water Stools After a Water Failure',
    organism: 'Vibrio cholerae',
    family: 'Curved Gram-negative bacilli',
    vignette: 'A 31-year-old man from a district whose water supply failed presents with a day of profuse, painless, odourless watery diarrhoea described as rice-water, and vomiting. He is weak, his eyes are sunken, his skin tents, and his blood pressure is 84/50 with a thready pulse at 132.',
    locator: 'Phase 1 (profuse painless watery diarrhoea), Phase 2 (stool examination and culture), Phase 4 (rehydration-first management).',
    v: { hr: 132, bpSys: 84, bpDia: 50, rr: 26, temp: 36.4, spo2: 95 },
    presentation: {
      build: 'adult', ageYears: 31, skin: 'pale',
      signs: [{ t: 'sunken-eyes' }, { t: 'skin-tent' }],
      inspection: ['Sunken eyes, dry cracked lips, hushed voice', 'Skin stays tented when pinched'],
      focus: [0, 1.0, 0.1],
    },
    st: [
      {
        q: 'His blood pressure is 84/50 and he is passing litres of stool. What comes first?',
        c: ['Aggressive rehydration, oral rehydration solution where he can drink and intravenous fluids where he cannot, with strict input and output recording.', 'Cholera kills through hypovolaemic shock, so fluid replacement is the treatment that saves life; the antibiotic shortens shedding but does not replace fluids.'],
        w: [
          ['Start an antibiotic and defer fluids until the culture returns.', 'The patient is in shock from fluid loss now; the culture cannot wait and neither can the fluids.'],
          ['Give an antidiarrhoeal to slow the losses instead of replacing them.', 'Slowing the stool does not replace what has already been lost and is not the treatment for cholera.'],
        ],
        ex: 'Cholera produces an enterotoxin that drives profuse painless rice-water diarrhoea; the immediate risk is dehydration and shock, so rehydration is the priority (Quantaray scenario 8).',
      },
      {
        q: 'Which laboratory picture supports cholera?',
        c: ['A comma-shaped motile Gram-negative bacillus, oxidase-positive, sucrose-fermenting yellow colonies on thiosulphate-citrate-bile salts agar, agglutinating with O1 antiserum.', 'Vibrio is curved, has a single polar flagellum, is oxidase-positive and sucrose-fermenting (yellow on TCBS) and is confirmed by serology on O1 or O139.'],
        w: [
          ['A non-motile lactose fermenter forming pink colonies on MacConkey.', 'That pattern fits a coliform; the agent we are after is motile, oxidase-positive and sucrose-fermenting.'],
          ['Spore-forming Gram-positive rods growing in chains.', 'Spore-forming Gram-positive rods describe Bacillus or Clostridium, not this organism.'],
        ],
        ex: 'Vibrio cholerae: curved Gram-negative rod with a single polar flagellum, oxidase-positive, grows in alkaline peptone water, yellow sucrose-fermenting colonies on TCBS agar, agglutinates with specific O1/O139 antisera (Quantaray scenario 8).',
      },
      {
        q: 'What is the mechanism that explains the volume of stool?',
        c: ['Cholera toxin ADP-ribosylates a G protein and locks adenylate cyclase on, so chloride and water pour into the gut lumen.', 'The toxin permanently activates adenylate cyclase, raising cyclic AMP and driving massive isotonic secretion; the mucosa itself stays intact.'],
        w: [
          ['The organism invades the colonic mucosa and causes bloody ulcers.', 'Cholera does not invade; the mucosa is intact, which is why the stool is rice-water rather than bloody.'],
          ['A cytotoxin destroys the villi so absorption stops alone.', 'Secretion, not villous destruction, explains the volume; the toxin acts through cyclic AMP.'],
        ],
        ex: 'Cholera toxin: the A subunit ADP-ribosylates Gs, adenylate cyclase stays active, cyclic AMP rises and the crypt cells secrete chloride and water (Quantaray scenario 8).',
      },
      {
        q: 'Which definitive plan is right once he is being rehydrated?',
        c: ['Single-dose or short-course oral doxycycline or azithromycin according to local guidance, continued aggressive rehydration, zinc for children, and notification with water-source control.', 'Antibiotics shorten the duration of shedding and stool volume; rehydration continues in parallel, and case notification plus safe water stops the outbreak.'],
        w: [
          ['Stop fluids once the diarrhoea slows and discharge without follow-up.', 'Stopping fluids on the basis of stool volume is unsafe; reassess hydration status, not stool count.'],
          ['Long-term oral penicillin for six weeks.', 'Penicillin is not the agent used for cholera and six weeks of therapy has no basis here.'],
        ],
        ex: 'Cholera treatment: rehydration is the core, with a single dose of doxycycline or azithromycin as adjunct, zinc in children, and public health measures (oral cholera vaccine, safe water, sanitation) to break transmission (Quantaray scenario 8).',
      },
    ],
    pearls: [
      'Painless rice-water diarrhoea with shock means cholera; fluids come before antibiotics (Quantaray scenario 8).',
      'Vibrio cholerae is curved, motile, oxidase-positive and sucrose-fermenting: yellow colonies on TCBS (Quantaray scenario 8).',
      'Cholera toxin locks adenylate cyclase on; the mucosa is intact, so the stool is not bloody (Quantaray scenario 8).',
    ],
    outcome: 'With measured rehydration his pulse slows, his blood pressure returns to 116/72 and the stool volume halves within a day. Doxycycline shortens shedding, the household water supply is treated and the district is notified.',
    outcomeLost: 'Fluid replacement lagged behind the losses. He became anuric with acute kidney injury and needed intensive care and renal support.',
  },
  {
    n: 9,
    id: 'q09-vibrio-vulnificus-necrotising-wound',
    title: 'Bullae on the Leg After the Coast',
    organism: 'Vibrio vulnificus (necrotising wound infection and sepsis)',
    family: 'Curved Gram-negative bacilli',
    vignette: 'A 52-year-old man with alcoholic cirrhosis scraped his shin on coastal rocks eighteen hours ago while gathering raw oysters. He now has pain far out of proportion to the wound, spreading purple ecchymosis, haemorrhagic bullae and dusky skin, and he is hypotensive at 88/54 with a pulse of 128.',
    locator: 'Phase 1 (clinical presentation), Phase 2 (wound and blood cultures), Phase 3 (wrong versus correct intervention), Result (stabilisation).',
    v: { hr: 128, bpSys: 88, bpDia: 54, rr: 26, temp: 39.2, spo2: 94 },
    presentation: {
      build: 'adult', ageYears: 52, skin: 'dusky',
      signs: [{ t: 'purpura' }],
      inspection: ['Haemorrhagic bullae and purple ecchymosis over the shin', 'Pain on palpation far beyond the visible margin'],
      focus: [0, 1.0, 0.1],
    },
    st: [
      {
        q: 'A man with cirrhosis has spreading bullae and ecchymosis on the leg with a pressure of 88/54. What does he need first?',
        c: ['Treat this as necrotising soft tissue infection with septic shock: resuscitation, an immediate surgical review for debridement, and intravenous cover that includes marine organisms.', 'Pain out of proportion, bullae and spread within hours are the hallmarks of necrotising infection. In this patient the decompensation is fast and surgery is the treatment that changes the outcome.'],
        w: [
          ['Clean and dress the wound and prescribe oral antibiotics as an outpatient.', 'This is not a wound to dress. Oral therapy and dressings delay the only intervention that stops the spread.'],
          ['Arrange an MRI first and defer the surgical opinion until imaging is back.', 'Imaging must never delay debridement in suspected necrotising infection. The surgeon reviews him now.'],
        ],
        ex: 'Necrotising soft tissue infection with shock is a surgical emergency and antibiotics alone are not source control (Quantaray scenario 9).',
      },
      {
        q: 'Which samples and laboratory work-up?',
        c: ['Wound exudate and blood cultures, which grow halophilic curved oxidase-positive Gram-negative rods that need sodium chloride, plus liver and iron studies because cirrhosis with iron overload is the risk factor.', 'The organism has to be grown from the wound and the blood, and the underlying liver disease is what makes this particular patient vulnerable.'],
        w: [
          ['A wound swab for fungal culture, and treat while waiting for it.', 'A fungal culture misses the bacterial cause. Halophilic curved rods on salt-containing media are the finding to look for.'],
          ['Blood cultures only, since the wound is obviously contaminated.', 'The wound is the source, and its exudate gives both the organism and its sensitivity. Wound and blood cultures are both sent.'],
        ],
        ex: 'The isolate is halophilic: it needs sodium chloride, is oxidase positive and appears as short curved Gram-negative rods in wound exudate and blood (Quantaray scenario 9).',
      },
      {
        q: 'What is the organism and why is it so aggressive here?',
        c: ['Vibrio vulnificus, a halophilic oxidase-positive curved rod that causes necrotising fasciitis and bacteraemia within hours in cirrhosis because saturated ferritin feeds its growth.', 'Metalloproteinases, cytolysins and capsular polysaccharide break down the tissue matrix, and the iron-loaded cirrhotic patient gives it the environment it needs.'],
        w: [
          ['Streptococcus pyogenes cellulitis.', 'Group A streptococcus can also necrotise tissue, but it is a Gram-positive coccus in chains, is not halophilic and does not require salt. The coastal oyster exposure and cirrhosis fit the marine rod.'],
          ['Pseudomonas aeruginosa from a contaminated wound.', 'Pseudomonas is a non-fermenter that grows without added salt, is oxidase positive but not halophilic, and does not produce this fulminant bullous picture within eighteen hours in cirrhosis.'],
        ],
        ex: 'Vibrio vulnificus: halophilic curved Gram-negative rod, oxidase positive, requires sodium chloride, produces metalloproteinases and cytolysins, and is fulminant in chronic liver disease with iron overload (Quantaray scenario 9).',
      },
      {
        q: 'How is he treated?',
        c: ['Emergency surgical debridement with IV ceftriaxone plus IV doxycycline, and intensive care support.', 'Debridement removes avascular necrotic tissue and lowers the bacterial load, while the two antibiotics act on the cell wall and on the 30S ribosome to stop protein and toxin production.'],
        w: [
          ['Topical antiseptic with oral cephalexin alone.', 'Cephalexin has no useful activity against halophilic vibrios and oral levels do not reach hypoperfused necrotic tissue, so the infection keeps spreading.'],
          ['Surgical debridement with no antimicrobial therapy.', 'Debridement removes dead tissue but does not clear the bacteraemia. Dual antibiotic cover is part of the treatment.'],
        ],
        ex: 'Vibrio vulnificus necrotising infection: emergency debridement with ceftriaxone plus doxycycline, in intensive care (Quantaray scenario 9).',
      },
    ],
    pearls: [
      'Pain out of proportion with bullae and rapid spread after coastal water or oyster contact means necrotising infection until proven otherwise (Quantaray scenario 9).',
      'Vibrio vulnificus is halophilic, oxidase positive and needs sodium chloride; cirrhosis with iron overload makes it fulminant (Quantaray scenario 9).',
      'Surgery plus ceftriaxone and doxycycline is the treatment; oral monotherapy does not reach the tissue (Quantaray scenario 9).',
    ],
    outcome: 'Debridement halts the spread, the wound bed granulates, blood cultures clear and he leaves intensive care with the shock resolved.',
    outcomeLost: 'Without debridement the necrosis advanced, he stayed in septic shock with persistent bacteraemia and needed amputation and prolonged intensive care.',
  },
  {
    n: 10,
    id: 'q10-campylobacter-jejuni-enterocolitis',
    title: 'Bloody Diarrhoea Two Days After Chicken',
    organism: 'Campylobacter jejuni (acute enterocolitis)',
    family: 'Curved Gram-negative bacilli',
    vignette: 'A 24-year-old presents with fever at 38.6 C, severe cramping lower abdominal pain and profuse bloody, mucopurulent diarrhoea for two days, starting after an undercooked grilled chicken meal. He is flushed and slightly dry, with a pulse of 108 and a pressure of 106/66.',
    locator: 'Phase 1 (clinical presentation), Phase 2 (stool microscopy and culture), Phase 3 (wrong versus correct intervention), Result (stabilisation).',
    v: { hr: 108, bpSys: 106, bpDia: 66, rr: 20, temp: 38.6, spo2: 97 },
    presentation: {
      build: 'adult', ageYears: 24, skin: 'flushed',
      signs: [{ t: 'sweat' }],
      inspection: ['Dry mucous membranes with mild tachycardia', 'Lower abdominal tenderness without guarding'],
      focus: [0, 1.0, 0.1],
    },
    st: [
      {
        q: 'A 24-year-old has two days of feverish bloody diarrhoea after undercooked chicken. What comes first?',
        c: ['Assess hydration and electrolytes, send stool for microscopy and culture, use enteric precautions, and avoid antimotility drugs until the cause is known.', 'Invasive bloody diarrhoea can be several organisms, and stopping the bowel before the cause is known can prolong the illness; hydration and a stool sample are what the next decision depends on.'],
        w: [
          ['Give loperamide to stop the diarrhoea and send him home.', 'Antimotility drugs in invasive bloody diarrhoea can prolong the illness, and in an attaching-effacing organism such as EHEC they increase the risk of haemolytic uraemic syndrome.'],
          ['Start empirical antibiotics before any stool sample, without assessing hydration.', 'The stool sample comes first and hydration comes first. Blind antibiotics before culture is taken lose both the organism and its sensitivity.'],
        ],
        ex: 'Bloody diarrhoea needs a stool sample, hydration assessment and enteric precautions, with antimotility drugs avoided until the organism is known (Quantaray scenario 10).',
      },
      {
        q: 'Which laboratory findings support this organism?',
        c: ['Stool Gram stain showing small S-shaped or seagull-wing Gram-negative rods with rapid darting motility, and culture on Skirrow or Campy-BA medium at 42 C in a microaerophilic atmosphere, oxidase positive.', 'The morphology and motility are characteristic, and the organism needs 5 percent oxygen, 10 percent carbon dioxide and 85 percent nitrogen at 42 C to grow.'],
        w: [
          ['Blood cultures as the only investigation.', 'This is a mucosal enteric infection; blood cultures are usually negative and will not identify the organism in the stool.'],
          ['Stool for ova and parasites with no bacterial culture.', 'Parasitology will not grow this organism. A bacterial stool culture on selective medium at 42 C is needed.'],
        ],
        ex: 'Campylobacter jejuni: S-shaped or seagull-wing Gram-negative rod, darting motility, oxidase positive, grows on Skirrow or Campy-BA at 42 C in microaerophilic conditions (Quantaray scenario 10).',
      },
      {
        q: 'What is the diagnosis and what late complication should be anticipated?',
        c: ['Campylobacter jejuni enterocolitis, an invasive curved rod whose lipo-oligosaccharide mimics human gangliosides and carries a risk of Guillain-Barre syndrome afterwards.', 'Cross reactivity between the bacterial lipo-oligosaccharide GM1-like epitopes and peripheral nerve gangliosides is the mechanism behind the post-infectious neuropathy.'],
        w: [
          ['Shigellosis, because the stool is bloody.', 'Shigella is a non-motile Gram-negative rod that does not grow at 42 C in microaerophilic conditions and does not show darting motility. The seagull-wing morphology and the culture conditions settle it.'],
          ['An ulcerative colitis flare that needs steroids.', 'Fever, a two-day history and a specific food exposure point to infection. Steroids without excluding an infectious cause can be harmful.'],
        ],
        ex: 'Campylobacter jejuni invades the terminal ileum and colon and produces cytolethal distending toxin; its lipo-oligosaccharide cross reacts with nerve gangliosides, which is the link to Guillain-Barre syndrome (Quantaray scenario 10).',
      },
      {
        q: 'How is he managed?',
        c: ['Rehydration and electrolyte replacement, azithromycin only for severe disease, immunosuppression or early presentation, hygiene advice, and follow-up for post-infectious sequelae such as reactive arthritis and Guillain-Barre syndrome.', 'Most cases are self-limited with supportive care; the macrolide is for the severe or high-risk patient, and the late sequelae are what follow-up is for.'],
        w: [
          ['A routine antibiotic for every case plus an antimotility drug.', 'Most cases are self-limited and antimotility is avoided; antibiotics are reserved for severe or high-risk disease.'],
          ['An empirical fluoroquinolone for two weeks.', 'Fluoroquinolone resistance in Campylobacter is common and two weeks is not the course. Where an antibiotic is indicated, a macrolide is used.'],
        ],
        ex: 'Campylobacter enterocolitis: supportive rehydration, a macrolide only for severe or high-risk disease, and follow-up for reactive arthritis and Guillain-Barre syndrome (Quantaray scenario 10).',
      },
    ],
    pearls: [
      'Bloody diarrhoea after undercooked poultry with seagull-wing rods on stool Gram stain is Campylobacter (Quantaray scenario 10).',
      'It grows at 42 C in a microaerophilic atmosphere on Skirrow or Campy-BA medium and is oxidase positive (Quantaray scenario 10).',
      'Lipo-oligosaccharide cross reactivity with nerve gangliosides is the link to Guillain-Barre syndrome (Quantaray scenario 10).',
    ],
    outcome: 'He is rehydrated, the stools settle over five days without antibiotics, stool culture confirms the organism, and he is reviewed for reactive arthritis and neurological sequelae.',
    outcomeLost: 'He was given an antimotility drug with no assessment. The bloody diarrhoea continued, he became dehydrated with acute kidney injury and needed admission for intravenous fluids.',
  },
]

export const PART2 = specs.map(assemble)
// Authored specs, exported so the /audit answer-key view can assemble the unscrubbed text.
export const PART2_SPECS = specs

