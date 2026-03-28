SYMPTOMS_LIST = [
    "fever", "cough", "nausea", "headache", "fatigue", "sore_throat",
    "body_ache", "vomiting", "diarrhea", "loss_of_appetite", "chills",
    "runny_nose", "chest_pain", "shortness_of_breath", "dizziness",
    "skin_rash", "joint_pain", "abdominal_pain"
]

SYMPTOM_ALIASES = {
    "temperature": "fever", "high temperature": "fever", "hot": "fever",
    "cold": "chills", "shivering": "chills", "shiver": "chills",
    "coughing": "cough", "dry cough": "cough", "wet cough": "cough",
    "sick": "nausea", "queasy": "nausea", "throwing up": "vomiting",
    "puke": "vomiting", "vomit": "vomiting",
    "loose motions": "diarrhea", "loose stool": "diarrhea", "stomach upset": "diarrhea",
    "tired": "fatigue", "exhausted": "fatigue", "weakness": "fatigue", "weak": "fatigue",
    "headaches": "headache", "migraine": "headache", "head pain": "headache",
    "throat pain": "sore_throat", "sore throat": "sore_throat",
    "muscle pain": "body_ache", "muscle ache": "body_ache",
    "not eating": "loss_of_appetite", "no appetite": "loss_of_appetite",
    "rash": "skin_rash", "itching": "skin_rash", "hives": "skin_rash",
    "joint ache": "joint_pain", "knee pain": "joint_pain", "arthritis": "joint_pain",
    "stomach pain": "abdominal_pain", "belly pain": "abdominal_pain",
    "breathless": "shortness_of_breath", "breathing difficulty": "shortness_of_breath",
    "sneezing": "runny_nose", "runny": "runny_nose",
    "dizzy": "dizziness", "vertigo": "dizziness",
    "chest tightness": "chest_pain", "chest discomfort": "chest_pain"
}

DISEASE_RULES = {
    "Viral Fever": {
        "primary": ["fever", "body_ache", "fatigue", "chills"],
        "secondary": ["headache", "loss_of_appetite", "cough"],
        "exclude": ["diarrhea", "vomiting", "skin_rash"],
        "description": "A common viral infection causing fever, body aches, and fatigue. Usually resolves in 5-7 days with rest.",
        "severity_map": {"Mild": ["low-grade fever", "mild fatigue"], "Moderate": ["high fever"], "Severe": ["persistent high fever", "extreme weakness"]},
        "precautions": [
            "Get plenty of rest",
            "Stay isolated to prevent spreading infection",
            "Monitor body temperature regularly",
            "Avoid strenuous activity",
            "Consult a doctor if fever exceeds 103°F / 39.4°C"
        ],
        "diet": {
            "morning": ["Warm turmeric milk", "Banana", "Light idli with sambhar", "Tulsi tea"],
            "lunch": ["Khichdi with ghee", "Dal soup", "Boiled rice with curd"],
            "dinner": ["Vegetable soup", "Light moong dal khichdi", "Warm roti with dal"],
            "snacks": ["Coconut water", "Pomegranate juice", "Light biscuits", "ORS"],
            "avoid": ["Spicy food", "Fried items", "Cold drinks", "Heavy non-veg", "Oily snacks"],
            "hydration": ["Drink 8-10 glasses of warm water daily", "Coconut water for electrolytes", "Herbal teas (ginger, tulsi)", "Avoid cold beverages"]
        },
        "remedies": ["Tulsi + ginger kadha (boil in water)", "Turmeric milk (haldi doodh) at bedtime", "Ginger + honey + lemon tea", "Steam inhalation with ajwain", "Wet cloth on forehead for fever"]
    },
    "Common Cold": {
        "primary": ["runny_nose", "cough", "sore_throat"],
        "secondary": ["headache", "fatigue", "chills"],
        "exclude": ["fever", "vomiting", "diarrhea"],
        "description": "A mild upper respiratory viral infection affecting the nose and throat. Usually clears up within 7-10 days.",
        "precautions": [
            "Cover mouth while sneezing or coughing",
            "Wash hands frequently",
            "Avoid cold water and cold foods",
            "Keep nose and throat warm",
            "Use steam inhalation twice daily"
        ],
        "diet": {
            "morning": ["Ginger tea with honey", "Warm poha", "Soaked almonds", "Kadha (herbal drink)"],
            "lunch": ["Vegetable khichdi", "Tomato soup", "Moong dal with roti"],
            "dinner": ["Chicken soup (non-veg)", "Warm dalia", "Light dal with rice"],
            "snacks": ["Honey + ginger", "Warm lime water", "Chyawanprash"],
            "avoid": ["Cold drinks", "Ice cream", "Banana", "Curd at night", "Fried snacks"],
            "hydration": ["Hot water with lemon and honey", "Kadha 2-3 times a day", "Ginger tea", "Avoid cold water entirely"]
        },
        "remedies": ["Ginger + tulsi + black pepper kadha", "Honey + ginger paste for sore throat", "Steam inhalation with eucalyptus oil", "Gargle with warm saltwater", "Mustard oil in nostrils (home remedy)"]
    },
    "Food Poisoning": {
        "primary": ["vomiting", "diarrhea", "nausea", "abdominal_pain"],
        "secondary": ["fever", "fatigue", "loss_of_appetite"],
        "exclude": ["cough", "runny_nose", "skin_rash"],
        "description": "Caused by consuming contaminated food or water. Symptoms typically appear within hours of eating.",
        "precautions": [
            "Stop eating solid food for a few hours",
            "Sip fluids slowly to stay hydrated",
            "Avoid anti-diarrheal medications without doctor advice",
            "See a doctor if symptoms persist over 24 hours",
            "Rest and monitor for signs of dehydration"
        ],
        "diet": {
            "morning": ["ORS solution", "Banana", "Plain roti (dry)", "Coconut water"],
            "lunch": ["Plain khichdi (without spices)", "Curd rice", "Boiled potato"],
            "dinner": ["Clear vegetable soup", "Plain dal", "Soft boiled rice"],
            "snacks": ["ORS frequently", "Electrolyte drinks", "Banana"],
            "avoid": ["Dairy products (initially)", "Spicy food", "Fried food", "Alcohol", "Fiber-rich foods initially"],
            "hydration": ["ORS every 30 minutes", "Sip water slowly", "Coconut water", "Avoid juices initially"]
        },
        "remedies": ["Jeera (cumin) water – boil and sip", "Coriander leaves juice with salt", "Ajwain + salt in warm water", "Ginger + salt before meals", "Pomegranate juice to soothe stomach"]
    },
    "Migraine": {
        "primary": ["headache", "nausea", "dizziness"],
        "secondary": ["vomiting", "fatigue", "loss_of_appetite"],
        "exclude": ["fever", "cough", "runny_nose"],
        "description": "A neurological condition causing severe, throbbing headaches often with nausea and sensitivity to light and sound.",
        "precautions": [
            "Rest in a dark, quiet room",
            "Avoid triggers: bright light, loud noise, strong smells",
            "Do not skip meals",
            "Maintain regular sleep schedule",
            "Manage stress with relaxation techniques"
        ],
        "diet": {
            "morning": ["Almonds (soaked overnight)", "Banana", "Warm water with lemon", "Spinach smoothie"],
            "lunch": ["Spinach dal", "Avocado salad", "Brown rice with vegetables"],
            "dinner": ["Pumpkin seed salad", "Light moong soup", "Bajra roti with leafy greens"],
            "snacks": ["Magnesium-rich nuts (almonds, cashews)", "Pumpkin seeds", "Dark chocolate (small amount)"],
            "avoid": ["Aged cheese", "Alcohol (especially red wine)", "Caffeine (or withdrawal)", "Processed meats", "Pickles", "Monosodium glutamate (MSG)"],
            "hydration": ["Drink water consistently throughout the day", "Avoid dehydration", "Herbal teas (peppermint, lavender)", "Avoid alcohol completely"]
        },
        "remedies": ["Cold pack on forehead / temples", "Peppermint oil massage on temples", "Ginger tea to reduce nausea", "Magnesium supplement (consult doctor)", "Practice yoga and breathing exercises"]
    },
    "Dengue Fever": {
        "primary": ["fever", "joint_pain", "body_ache", "skin_rash"],
        "secondary": ["headache", "fatigue", "nausea", "loss_of_appetite"],
        "exclude": ["runny_nose", "cough", "diarrhea"],
        "description": "A mosquito-borne viral disease causing high fever, severe joint pain, and skin rash. Requires medical attention.",
        "precautions": [
            "Seek medical attention immediately",
            "Monitor platelet count regularly",
            "Avoid aspirin and ibuprofen (can cause bleeding)",
            "Use mosquito repellent",
            "Stay hydrated"
        ],
        "diet": {
            "morning": ["Papaya leaf juice (proven to increase platelets)", "Pomegranate juice", "Coconut water"],
            "lunch": ["Khichdi with ghee", "Boiled vegetables", "Orange juice"],
            "dinner": ["Light dal soup", "Soft cooked rice", "Bone broth"],
            "snacks": ["Kiwi", "Pomegranate", "Coconut water", "Guava"],
            "avoid": ["Spicy food", "Oily food", "Caffeinated drinks", "Alcohol"],
            "hydration": ["Drink 3+ liters of fluids daily", "Papaya leaf extract juice", "Coconut water every 2 hours", "Fresh fruit juices"]
        },
        "remedies": ["Papaya leaf extract juice (natural platelet booster)", "Giloy kadha (immunity booster)", "Neem leaves extract", "Tulsi + black pepper tea", "Fresh pomegranate juice"]
    },
    "Gastritis": {
        "primary": ["abdominal_pain", "nausea", "loss_of_appetite"],
        "secondary": ["vomiting", "diarrhea", "fatigue"],
        "exclude": ["fever", "cough", "skin_rash"],
        "description": "Inflammation of the stomach lining causing abdominal pain, nausea, and digestive discomfort.",
        "precautions": [
            "Eat small, frequent meals",
            "Avoid skipping meals",
            "Reduce stress",
            "Avoid lying down immediately after eating",
            "Avoid NSAIDs like aspirin"
        ],
        "diet": {
            "morning": ["Warm water on empty stomach", "Oatmeal with banana", "Coconut water"],
            "lunch": ["Plain curd rice", "Boiled vegetables with minimal spices", "Moong dal khichdi"],
            "dinner": ["Vegetable soup", "Soft roti with dal", "Boiled rice"],
            "snacks": ["Banana", "Coconut water", "Buttermilk (chaach)"],
            "avoid": ["Spicy food", "Acidic foods (tomato, citrus in excess)", "Alcohol", "Coffee", "Fried food", "Carbonated drinks"],
            "hydration": ["Warm water throughout the day", "Chaach (buttermilk)", "Aloe vera juice", "Avoid cold water"]
        },
        "remedies": ["Jeera water (cumin water)", "Ajwain + warm water", "Aloe vera juice on empty stomach", "Coconut water", "Fennel (saunf) tea after meals"]
    },
    "Influenza (Flu)": {
        "primary": ["fever", "body_ache", "fatigue", "cough", "chills"],
        "secondary": ["headache", "sore_throat", "runny_nose", "loss_of_appetite"],
        "exclude": ["diarrhea", "skin_rash", "joint_pain"],
        "description": "A highly contagious respiratory infection more severe than common cold, caused by influenza viruses.",
        "precautions": [
            "Rest completely for at least 3-5 days",
            "Avoid contact with others",
            "Cover mouth and nose when coughing",
            "Consider antiviral medication if diagnosed within 48 hours",
            "Stay warm"
        ],
        "diet": {
            "morning": ["Turmeric milk", "Soft khichdi", "Ginger tea with honey"],
            "lunch": ["Chicken broth / clear soup", "Soft rice and dal", "Steamed vegetables"],
            "dinner": ["Warm vegetable soup", "Soft moong dal", "Light roti"],
            "snacks": ["ORS or electrolyte drinks", "Honey + lemon warm water", "Banana"],
            "avoid": ["Dairy (can increase mucus)", "Cold food/drinks", "Spicy food", "Alcohol"],
            "hydration": ["8-10 glasses warm water", "Electrolyte drinks", "Herbal teas", "Coconut water"]
        },
        "remedies": ["Tulsi + ginger + clove kadha", "Turmeric + black pepper milk", "Steam inhalation with camphor", "Honey + ginger for sore throat", "Ajwain seeds in warm water"]
    },
    "Typhoid": {
        "primary": ["fever", "fatigue", "loss_of_appetite", "abdominal_pain"],
        "secondary": ["headache", "body_ache", "nausea", "diarrhea"],
        "exclude": ["cough", "runny_nose", "skin_rash"],
        "description": "A bacterial infection caused by Salmonella typhi, spread through contaminated food and water. Requires antibiotic treatment.",
        "precautions": [
            "Seek immediate medical attention and start antibiotics",
            "Strictly follow prescribed medication course",
            "Only drink boiled or bottled water",
            "Ensure food hygiene",
            "Rest completely"
        ],
        "diet": {
            "morning": ["Banana", "Boiled egg (soft)", "Warm water", "ORS"],
            "lunch": ["Plain khichdi", "Curd rice", "Boiled vegetables (no spices)"],
            "dinner": ["Clear dal soup", "Soft plain rice", "Vegetable broth"],
            "snacks": ["Coconut water", "Banana", "Apple (without skin)"],
            "avoid": ["Raw vegetables", "Spicy food", "Fried food", "High-fiber foods", "Dairy initially"],
            "hydration": ["ORS regularly", "Boiled cooled water only", "Coconut water", "Pomegranate juice"]
        },
        "remedies": ["Clove water (antibacterial)", "Banana and honey (gentle on stomach)", "Basil + ginger tea (immunity)", "Lime juice (vitamin C)", "Probiotics (curd/yogurt)"]
    }
}

FOLLOW_UP_MAP = {
    "fever": [
        {"id": "fever_duration", "question": "How long have you had the fever?", "type": "select", "options": ["Less than 24 hours", "1-3 days", "3-5 days", "More than 5 days"]},
        {"id": "fever_temp", "question": "What is your approximate temperature?", "type": "select", "options": ["Below 100°F / 37.8°C", "100-101°F / 37.8-38.3°C", "102-103°F / 38.9-39.4°C", "Above 103°F / 39.4°C"]}
    ],
    "nausea": [
        {"id": "nausea_vomiting", "question": "Are you experiencing vomiting?", "type": "select", "options": ["No", "Once or twice", "Frequently (3+ times)"]},
        {"id": "nausea_food", "question": "Did symptoms start after eating?", "type": "select", "options": ["Yes", "No", "Unsure"]}
    ],
    "headache": [
        {"id": "headache_severity", "question": "How severe is your headache?", "type": "select", "options": ["Mild (dull ache)", "Moderate (distracting)", "Severe (throbbing/pounding)"]},
        {"id": "headache_location", "question": "Where is the headache?", "type": "select", "options": ["Forehead", "One side (temple)", "Back of head", "All over"]}
    ],
    "cough": [
        {"id": "cough_type", "question": "What type of cough?", "type": "select", "options": ["Dry cough", "Wet/productive cough", "Both"]},
        {"id": "cough_duration", "question": "How long have you been coughing?", "type": "select", "options": ["Less than 3 days", "3-7 days", "More than a week"]}
    ],
    "diarrhea": [
        {"id": "diarrhea_frequency", "question": "How many times per day?", "type": "select", "options": ["1-2 times", "3-5 times", "More than 5 times"]},
        {"id": "diarrhea_blood", "question": "Is there blood in stool?", "type": "select", "options": ["No", "Traces", "Yes"]}
    ],
    "body_ache": [
        {"id": "body_ache_severity", "question": "How severe are the body aches?", "type": "select", "options": ["Mild", "Moderate", "Severe (cannot move normally)"]}
    ],
    "joint_pain": [
        {"id": "joint_pain_location", "question": "Which joints are affected?", "type": "select", "options": ["Knees", "Wrists/ankles", "Multiple joints", "All joints"]}
    ],
    "abdominal_pain": [
        {"id": "abdominal_pain_type", "question": "How would you describe the abdominal pain?", "type": "select", "options": ["Cramping", "Sharp", "Burning", "Bloating"]}
    ],
    "shortness_of_breath": [
        {"id": "breath_when", "question": "When do you feel short of breath?", "type": "select", "options": ["At rest", "During light activity", "During exertion only"]}
    ]
}

SEVERITY_KEYWORDS = {
    "Severe": ["above 103", "more than 5 days", "frequently", "blood", "at rest", "severe (cannot", "severe (throbbing"],
    "Moderate": ["3-5 days", "3-5 times", "one side", "moderate", "burning", "1-week"],
    "Mild": ["less than 24", "1-3 days", "once or twice", "mild", "dry cough", "during exertion"]
}
