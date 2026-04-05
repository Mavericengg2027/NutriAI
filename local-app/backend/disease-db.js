// ─── NutriAI Disease Knowledge Base ───
// Comprehensive Indian disease database with symptom matching

export const DISEASE_DB = [
  {
    id: "dengue",
    name: "Dengue Fever",
    hindiName: "डेंगू बुखार",
    symptoms: [
      "high fever", "fever", "severe headache", "headache", "pain behind eyes", "eye pain",
      "joint pain", "muscle pain", "body ache", "bone pain", "rash", "skin rash",
      "low platelet", "bleeding", "nausea", "vomiting", "fatigue", "weakness"
    ],
    keySymptoms: ["fever", "joint pain", "rash", "pain behind eyes", "bone pain"],
    severity: "high",
    warning: "⚠️ DENGUE WARNING: If platelet count drops, seek emergency care immediately!",
    diet: {
      morning: "Papaya leaf juice (increases platelets), coconut water, pomegranate juice",
      lunch: "Khichdi with moong dal, vegetable soup, soft chapati with dal",
      dinner: "Light khichdi, palak soup, steamed vegetables with roti",
      avoid: "Oily/spicy food, alcohol, aspirin/ibuprofen (only paracetamol for fever)",
      special: "Drink 3-4 liters of fluids daily. Papaya leaf extract is proven to raise platelet count."
    },
    homeRemedies: [
      "Papaya leaf juice – crush fresh leaves and extract 2 tbsp juice twice daily",
      "Giloy (Tinospora) kadha – boil giloy stem in water and drink warm",
      "Kiwi and pomegranate juice to boost platelet count",
      "Cold compress on forehead to manage high fever"
    ],
    doSee: "See a doctor immediately if fever exceeds 104°F, or platelet count falls below 1 lakh"
  },
  {
    id: "malaria",
    name: "Malaria",
    hindiName: "मलेरिया",
    symptoms: [
      "fever", "chills", "shivering", "sweating", "headache", "vomiting", "nausea",
      "muscle pain", "fatigue", "cyclic fever", "high fever", "cold then hot",
      "rigors", "splenomegaly", "anemia", "yellow eyes"
    ],
    keySymptoms: ["chills", "shivering", "cyclic fever", "sweating", "rigors"],
    severity: "high",
    warning: "⚠️ MALARIA WARNING: Cyclic chills + fever = classic malaria. Get blood test ASAP!",
    diet: {
      morning: "Warm ginger lemon water, banana, light poha or upma",
      lunch: "Moong dal khichdi, tulsi-ginger soup, steamed rice",
      dinner: "Dal rice, vegetable soup, easily digestible foods",
      avoid: "Raw vegetables, spicy/oily food, alcohol, cold drinks",
      special: "Stay hydrated. Glucose water (ORS) helps prevent dehydration during sweating phases."
    },
    homeRemedies: [
      "Ginger + black pepper + honey tea – anti-parasitic properties",
      "Holy basil (tulsi) + black pepper decoction – traditional antimalarial",
      "Cinnamon tea with honey and black pepper",
      "Grapefruit juice (contains natural quinine-like compounds)"
    ],
    doSee: "Get blood test and antimalaria medication from doctor immediately"
  },
  {
    id: "typhoid",
    name: "Typhoid Fever",
    hindiName: "टाइफाइड",
    symptoms: [
      "prolonged fever", "continuous fever", "fever", "weakness", "fatigue",
      "stomach pain", "abdominal pain", "constipation", "diarrhea", "loss of appetite",
      "headache", "rose spots", "slow pulse", "coated tongue", "vomiting"
    ],
    keySymptoms: ["continuous fever", "stomach pain", "constipation", "coated tongue", "loss of appetite"],
    severity: "high",
    warning: "⚠️ TYPHOID: Needs antibiotic treatment. Do not delay.",
    diet: {
      morning: "Banana, boiled potato, plain rice water (kanji), soft idli",
      lunch: "Plain boiled rice with moong dal, mashed potato, bottlegourd (lauki) sabzi",
      dinner: "Khichdi, boiled vegetables, curd rice (if tolerated)",
      avoid: "Raw vegetables, high fiber food, spicy food, street food, raw fruits",
      special: "Soft, easily digestible food only. Boil all water before drinking."
    },
    homeRemedies: [
      "Clove tea – boil 5-6 cloves in water, drink warm (antibacterial)",
      "Apple juice + ginger – aids digestion and recovery",
      "Honey in warm water – soothes stomach and provides energy",
      "Cold sponging for fever management"
    ],
    doSee: "Widal test + blood culture needed. Antibiotic course from doctor is mandatory"
  },
  {
    id: "gastroenteritis",
    name: "Gastroenteritis / Food Poisoning",
    hindiName: "पेट की बीमारी / फूड पॉइजनिंग",
    symptoms: [
      "diarrhea", "loose motions", "vomiting", "nausea", "stomach pain", "stomach cramps",
      "abdominal pain", "fever", "dehydration", "weakness", "food poisoning"
    ],
    keySymptoms: ["diarrhea", "loose motions", "vomiting", "stomach cramps"],
    severity: "medium",
    warning: "⚠️ Stay hydrated! Serious dehydration can be dangerous.",
    diet: {
      morning: "ORS solution, banana, dry toast, rice water (maad)",
      lunch: "Plain khichdi with no spices, curd rice, boiled rice",
      dinner: "Moong dal soup, plain rice, light khichdi",
      avoid: "Dairy (except curd), spicy food, raw vegetables, oily food, fruits",
      special: "BRAT diet: Banana, Rice, Apple sauce, Toast. Drink ORS every hour."
    },
    homeRemedies: [
      "ORS solution – 1 liter water + 6 tsp sugar + 1/2 tsp salt",
      "Ginger + honey tea – reduces nausea",
      "Jeera (cumin) water – boil jeera in water, cool and drink",
      "Curd with a pinch of salt – restores gut bacteria"
    ],
    doSee: "See doctor if diarrhea lasts more than 2 days or blood in stool"
  },
  {
    id: "jaundice",
    name: "Jaundice (Hepatitis A/B)",
    hindiName: "पीलिया",
    symptoms: [
      "yellow eyes", "yellow skin", "jaundice", "dark urine", "pale stool",
      "fatigue", "weakness", "nausea", "loss of appetite", "abdominal pain",
      "itching", "fever", "yellow", "yellowing"
    ],
    keySymptoms: ["yellow eyes", "yellow skin", "dark urine", "pale stool"],
    severity: "high",
    warning: "⚠️ JAUNDICE: Liver is affected. Immediate medical attention needed!",
    diet: {
      morning: "Sugarcane juice (best remedy), lemon water, papaya",
      lunch: "Boiled vegetables, plain rice, moong dal soup, lauki/tori sabzi",
      dinner: "Light khichdi, steamed vegetables, tomato soup",
      avoid: "Alcohol (STRICTLY), oily/fried food, heavy protein, salt, spices, packaged food",
      special: "Sugarcane juice is a traditional and highly effective remedy for jaundice recovery."
    },
    homeRemedies: [
      "Sugarcane juice – 2 glasses daily (most effective traditional remedy)",
      "Tomato juice with a pinch of salt and pepper first thing in morning",
      "Lime juice mixed with ginger juice",
      "Radish (mooli) leaves juice – traditional liver detox"
    ],
    doSee: "Liver function test (LFT) required. Doctor supervision mandatory for hepatitis"
  },
  {
    id: "cold_flu",
    name: "Common Cold / Influenza",
    hindiName: "सर्दी-जुकाम / फ्लू",
    symptoms: [
      "cold", "cough", "runny nose", "stuffy nose", "blocked nose", "sneezing",
      "sore throat", "throat pain", "mild fever", "fever", "body ache", "headache",
      "fatigue", "congestion", "nasal congestion", "phlegm", "mucus"
    ],
    keySymptoms: ["runny nose", "cough", "sore throat", "sneezing", "nasal congestion"],
    severity: "low",
    diet: {
      morning: "Ginger-tulsi-honey tea, warm lemon water, fruits rich in Vitamin C (amla, oranges)",
      lunch: "Hot soup (tomato/chicken), khichdi, dal chawal",
      dinner: "Warm haldi milk (turmeric milk), light dal soup, soft roti",
      avoid: "Cold drinks, ice cream, refrigerated food, bananas, curd at night",
      special: "Steam inhalation with eucalyptus oil 2-3 times a day clears congestion."
    },
    homeRemedies: [
      "Haldi doodh (turmeric milk) – 1/2 tsp haldi + warm milk + honey at bedtime",
      "Ginger + tulsi + honey kadha – boil and drink 3x daily",
      "Steam inhalation with Vicks/eucalyptus oil",
      "Gargle with warm salt water 3-4 times a day"
    ],
    doSee: "See doctor if fever persists beyond 5 days or breathing difficulty occurs"
  },
  {
    id: "pneumonia",
    name: "Pneumonia / Chest Infection",
    hindiName: "निमोनिया",
    symptoms: [
      "difficulty breathing", "breathlessness", "chest pain", "chest tightness",
      "high fever", "cough", "productive cough", "mucus", "phlegm", "yellow mucus",
      "green mucus", "chills", "shivering", "fatigue", "confusion"
    ],
    keySymptoms: ["difficulty breathing", "chest pain", "productive cough", "high fever"],
    severity: "high",
    warning: "🚨 EMERGENCY: Difficulty breathing = SEEK EMERGENCY CARE IMMEDIATELY!",
    diet: {
      morning: "Warm ginger lemon honey water, light poha, banana",
      lunch: "Soup, khichdi, steamed vegetables, easily digestible foods",
      dinner: "Warm milk with turmeric, dal soup, soft bread",
      avoid: "Cold foods, dairy, spicy food, smoking environments",
      special: "Hydration is critical. Steam inhalation helps clear airways."
    },
    homeRemedies: [
      "Turmeric milk with black pepper twice daily",
      "Steam inhalation with eucalyptus oil for airway clearance",
      "Warm ginger-honey tea to soothe chest",
      "Mulethi (licorice root) tea – natural expectorant"
    ],
    doSee: "🚨 URGENT: See a doctor immediately. May need antibiotics or hospitalization"
  },
  {
    id: "diabetes",
    name: "Diabetes / High Blood Sugar",
    hindiName: "मधुमेह / शुगर",
    symptoms: [
      "frequent urination", "increased thirst", "excessive hunger", "weight loss",
      "blurred vision", "fatigue", "weakness", "slow healing", "tingling",
      "diabetes", "high sugar", "blood sugar", "sweet urine"
    ],
    keySymptoms: ["frequent urination", "excessive thirst", "fatigue", "weight loss"],
    severity: "medium",
    diet: {
      morning: "Methi seeds water (overnight soaked), amla juice, handful of mixed nuts",
      lunch: "Brown rice / bajra roti, green vegetables, dal, salad",
      dinner: "Multigrain roti, vegetable curry, less rice, early dinner",
      avoid: "White rice, maida, sugar, sweets, fruit juices, potato, packaged foods",
      special: "Bitter gourd (karela) juice is highly effective for managing blood sugar naturally."
    },
    homeRemedies: [
      "Karela (bitter gourd) juice – 30ml daily on empty stomach",
      "Methi seeds water – soak 1 tbsp overnight, drink water + chew seeds in morning",
      "Cinnamon tea – 1 tsp cinnamon in warm water (improves insulin sensitivity)",
      "Amla juice with turmeric – powerful antioxidant combination"
    ],
    doSee: "Regular monitoring of blood sugar. HbA1c test every 3 months"
  },
  {
    id: "hypertension",
    name: "High Blood Pressure (Hypertension)",
    hindiName: "उच्च रक्तचाप",
    symptoms: [
      "headache", "dizziness", "high blood pressure", "hypertension", "blurred vision",
      "chest pain", "shortness of breath", "nosebleed", "flushing", "blood pressure"
    ],
    keySymptoms: ["high blood pressure", "headache", "dizziness", "nosebleed"],
    severity: "high",
    diet: {
      morning: "Celery juice, banana, oatmeal, flaxseeds",
      lunch: "Brown rice, dal, lots of vegetables, salad with olive oil",
      dinner: "Light meal, grilled vegetables, lauki/tori sabzi, low-sodium dal",
      avoid: "Salt (strictly limit), pickles, papad, processed food, alcohol, red meat",
      special: "DASH diet: Eat more potassium-rich foods (banana, spinach, sweet potato)."
    },
    homeRemedies: [
      "Hibiscus tea (gudhal) – clinically proven to lower BP",
      "Garlic juice – 2-3 raw garlic cloves daily",
      "Celery juice – natural ACE inhibitor",
      "Deep breathing / pranayama – 10 minutes daily reduces BP significantly"
    ],
    doSee: "Monitor BP daily. If above 160/100 consistently, see doctor immediately"
  },
  {
    id: "acidity_gerd",
    name: "Acidity / GERD / Gas",
    hindiName: "एसिडिटी / गैस",
    symptoms: [
      "acidity", "heartburn", "acid reflux", "burping", "belching", "bloating",
      "stomach pain", "chest burning", "sour taste", "gas", "indigestion",
      "heaviness", "nausea after eating"
    ],
    keySymptoms: ["heartburn", "acid reflux", "burping", "bloating", "sour taste"],
    severity: "low",
    diet: {
      morning: "Amla juice or raw amla, banana, cold milk (if tolerated), coconut water",
      lunch: "Dal, rice, lauki/tori sabzi, curd, cucumber raita",
      dinner: "Light meal, khichdi, avoid eating within 2 hours of sleep",
      avoid: "Tea/coffee, citrus fruits, tomatoes, spicy/fried food, alcohol, carbonated drinks",
      special: "Eat smaller meals more frequently. Don't lie down immediately after eating."
    },
    homeRemedies: [
      "Cold milk – immediate relief from acidity burns",
      "Saunf (fennel) water after meals – digestive aid",
      "Aloevera juice – 30ml before meals soothes stomach lining",
      "Banana + cold milk smoothie – natural antacid"
    ],
    doSee: "See doctor if pain is severe or doesn't improve with home remedies"
  },
  {
    id: "anemia",
    name: "Anemia (Low Hemoglobin)",
    hindiName: "खून की कमी / एनीमिया",
    symptoms: [
      "weakness", "fatigue", "pale skin", "pale", "dizziness", "anemia",
      "low hemoglobin", "shortness of breath", "cold hands", "brittle nails",
      "hair loss", "palpitations", "tiredness"
    ],
    keySymptoms: ["weakness", "fatigue", "pale skin", "dizziness", "low hemoglobin"],
    severity: "medium",
    diet: {
      morning: "Dates + milk, pomegranate juice, jaggery water",
      lunch: "Palak (spinach) dal, rajma/chana, beetroot sabzi, iron-fortified roti",
      dinner: "Palak paneer, methi sabzi, chana dal, dry fruits",
      avoid: "Tea/coffee with meals (blocks iron absorption), excess milk with meals",
      special: "Vitamin C helps iron absorption – have lemon with iron-rich foods. Jaggery + til is a powerful combination."
    },
    homeRemedies: [
      "Pomegranate juice daily – rich in iron and improves hemoglobin",
      "Dates + jaggery – 4-5 dates with jaggery daily",
      "Drumstick (moringa) leaves – extremely high in iron, add to dal",
      "Amla juice – rich in Vitamin C, boosts iron absorption"
    ],
    doSee: "CBC blood test to check hemoglobin levels. Iron supplements may be needed"
  },
  {
    id: "migraine",
    name: "Migraine / Severe Headache",
    hindiName: "माइग्रेन",
    symptoms: [
      "severe headache", "migraine", "throbbing headache", "one sided headache",
      "light sensitivity", "sound sensitivity", "nausea with headache", "aura",
      "visual disturbance", "pounding headache"
    ],
    keySymptoms: ["severe headache", "one sided headache", "light sensitivity", "throbbing"],
    severity: "medium",
    diet: {
      morning: "Ginger tea, banana, almonds, avoid skipping meals",
      lunch: "Simple cooked meal, spinach, olive oil, fish (if non-veg)",
      dinner: "Light meal, avoid processed food, eat on time",
      avoid: "Aged cheese, chocolate, alcohol, MSG, processed meats, caffeine excess, irregular meal timing",
      special: "Maintain consistent sleep schedule and meal times. Dehydration triggers migraines."
    },
    homeRemedies: [
      "Ginger tea with honey – reduces migraine severity",
      "Peppermint oil applied to temples – cooling relief",
      "Cold/warm compress on forehead and neck",
      "Dark, quiet room rest during attack"
    ],
    doSee: "See neurologist if migraines are frequent or very severe"
  },
  {
    id: "sciatica",
    name: "Sciatica / Lower Back Pain",
    hindiName: "साइटिका / कमर दर्द",
    symptoms: [
      "lower back pain", "back pain", "sciatica", "radiating pain", "leg pain",
      "numbness in leg", "tingling in leg", "sharp pain in back", "backache"
    ],
    keySymptoms: ["lower back pain", "radiating pain", "sciatica", "leg pain"],
    severity: "medium",
    warning: "⚠️ Avoid heavy lifting and bending forward. This can worsen nerve compression.",
    diet: {
      morning: "Warm water with turmeric, walnuts, almonds",
      lunch: "Calcium-rich diet: paneer/tofu, green leafy vegetables, ragi roti",
      dinner: "Light dal, steamed vegetables, avoid inflammation-causing sugary foods",
      avoid: "Cold foods, highly processed items, excess sugar, sour foods (tamarind, curd at night)",
      special: "Anti-inflammatory diet (Vitamin D and B12 rich) helps nerve recovery."
    },
    homeRemedies: [
      "Hot/Cold compress on the lower back",
      "Gentle stretching (Bhujangasana / Cobra pose) if advised",
      "Garlic milk: Boil 2 crushed garlic cloves in milk (traditional remedy)",
      "Turmeric and ginger tea to reduce inflammation"
    ],
    doSee: "Consult an orthopedic/physiotherapist immediately. Get an MRI if numbness persists."
  },
  {
    id: "muscle_strain",
    name: "Muscle Strain / Spasm",
    hindiName: "मांसपेशियों में खिंचाव / मोच",
    symptoms: [
      "muscle pain", "body ache", "spasm", "cramp", "muscle pull", "stiffness",
      "soreness", "back pain", "neck pain", "shoulder pain"
    ],
    keySymptoms: ["muscle pull", "spasm", "stiffness", "soreness"],
    severity: "low",
    diet: {
      morning: "Banana (high potassium to prevent cramps), coconut water",
      lunch: "Protein-rich meal, dal, green salad, magnesium-rich foods like spinach",
      dinner: "Light khichdi or chicken soup (if non-veg)",
      avoid: "Alcohol (causes dehydration and cramps), excess caffeine",
      special: "Electrolytes and hydration are key. Drink ORS or nimbu pani."
    },
    homeRemedies: [
      "RICE protocol: Rest, Ice, Compression, Elevation",
      "Epsom salt warm bath to relax muscles",
      "Gentle massage with warm mustard oil or Mahanarayan taila",
      "Stay well hydrated to prevent further cramping"
    ],
    doSee: "See a doctor if pain is excruciating, swelling is severe, or no improvement in 3 days."
  },
  {
    id: "arthritis",
    name: "Arthritis / Joint Pain",
    hindiName: "गठिया / जोड़ों का दर्द",
    symptoms: [
      "joint pain", "knee pain", "stiff joints", "swelling in joints", "arthritis",
      "osteoarthritis", "rheumatoid", "body ache", "morning stiffness"
    ],
    keySymptoms: ["joint pain", "knee pain", "stiff joints", "swelling in joints"],
    severity: "medium",
    diet: {
      morning: "Methi (fenugreek) water, flaxseeds, warm lemon water",
      lunch: "Fatty fish (omega-3) or flaxseed/chia seeds, broccoli, whole grains",
      dinner: "Vegetable soup, light chapati, turmeric milk",
      avoid: "Red meat, refined sugar, fried foods, excess salt, trans fats",
      special: "Omega-3 fatty acids and antioxidants reduce joint inflammation heavily."
    },
    homeRemedies: [
      "Consume 1 tsp of soaked methi seeds daily in the morning",
      "Massage the joint with warm sesame (til) oil and garlic",
      "Turmeric (curcumin) supplement or haldi milk daily",
      "Epsom salt soak for painful joints"
    ],
    doSee: "Consult a rheumatologist or orthopedic doctor for precise diagnosis and management."
  },
  {
    id: "cervical_spondylosis",
    name: "Cervical Spondylosis / Neck Pain",
    hindiName: "सर्वाइकल / गर्दन दर्द",
    symptoms: [
      "neck pain", "shoulder pain", "stiff neck", "dizziness", "tingling in arms",
      "numbness in hands", "cervical", "upper back pain"
    ],
    keySymptoms: ["neck pain", "stiff neck", "tingling in arms", "cervical"],
    severity: "medium",
    warning: "⚠️ Do not use thick pillows. Maintain proper posture while using phones/computers.",
    diet: {
      morning: "Sesame (til) seeds, soaked almonds, warm milk",
      lunch: "Calcium and Vitamin D rich food, green leafy veggies, paneer/curd",
      dinner: "Light dinner, avoid sour and 'vati' (gas-forming) foods at night",
      avoid: "Sour foods (imli, heavy curd), very spicy food, cold drinks",
      special: "Adequate calcium and Vitamin D are essential for bone health."
    },
    homeRemedies: [
      "Use a cervical collar if prescribed",
      "Hot water bag or heating pad on the neck",
      "Neck stretching exercises (isometric neck exercises)",
      "Avoid sleeping on the stomach"
    ],
    doSee: "Consult a physiotherapist. Do not randomly crack your neck."
  }
];

// ─── Symptom Matcher ───
export function matchDiseases(userMessage) {
  const msg = userMessage.toLowerCase();
  const scores = [];

  for (const disease of DISEASE_DB) {
    let score = 0;
    let matchedSymptoms = [];

    // Use Word Boundary Regex to prevent partial matches (e.g. "back pain" matching "pain" inside "muscle pain" if substring was used)
    for (const symptom of disease.symptoms) {
      const regex = new RegExp("\\b" + symptom + "\\b", "i");
      if (regex.test(msg)) {
        score += 1;
        matchedSymptoms.push(symptom);
      }
    }

    // Bonus for key symptoms
    for (const keySymptom of disease.keySymptoms) {
       const regex = new RegExp("\\b" + keySymptom + "\\b", "i");
       if (regex.test(msg)) {
        score += 2; // Key symptoms worth more
      }
    }

    if (score > 0) {
      scores.push({ disease, score, matchedSymptoms });
    }
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Return top 2 matches
  return scores.slice(0, 2);
}

// ─── Build context string from matched diseases ───
export function buildDiseaseContext(matches) {
  if (matches.length === 0) return "";

  let context = "\n\n--- MATCHED CONDITIONS FROM KNOWLEDGE BASE ---\n";
  context += "Use this as your primary reference for the response:\n\n";

  for (const { disease, matchedSymptoms, score } of matches) {
    context += `## ${disease.name} (${disease.hindiName})\n`;
    context += `Matched symptoms: ${matchedSymptoms.join(", ")}\n`;
    if (disease.warning) context += `${disease.warning}\n`;
    context += `Severity: ${disease.severity.toUpperCase()}\n\n`;
    context += `Diet:\n`;
    context += `  🌅 Morning: ${disease.diet.morning}\n`;
    context += `  🍽️ Lunch: ${disease.diet.lunch}\n`;
    context += `  🌙 Dinner: ${disease.diet.dinner}\n`;
    context += `  ❌ Avoid: ${disease.diet.avoid}\n`;
    if (disease.diet.special) context += `  ⭐ Special: ${disease.diet.special}\n`;
    context += `\nHome Remedies:\n`;
    disease.homeRemedies.forEach(r => { context += `  • ${r}\n`; });
    if (disease.doSee) context += `\nWhen to see doctor: ${disease.doSee}\n`;
    context += "\n";
  }

  context += "--- END OF KNOWLEDGE BASE ---\n";
  return context;
}
