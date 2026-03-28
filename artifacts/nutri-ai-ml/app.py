import os
import re
import json
from flask import Flask, request, jsonify
from disease_data import (
    SYMPTOMS_LIST, SYMPTOM_ALIASES, DISEASE_RULES,
    FOLLOW_UP_MAP, SEVERITY_KEYWORDS
)

app = Flask(__name__)

def normalize_symptom(s):
    s = s.lower().strip().replace(" ", "_").replace("-", "_")
    if s in SYMPTOMS_LIST:
        return s
    if s.replace("_", " ") in SYMPTOM_ALIASES:
        return SYMPTOM_ALIASES[s.replace("_", " ")]
    if s in SYMPTOM_ALIASES:
        return SYMPTOM_ALIASES[s]
    return s if s in SYMPTOMS_LIST else None

def extract_symptoms_from_text(text):
    found = set()
    text_lower = text.lower()
    for alias, canonical in SYMPTOM_ALIASES.items():
        if alias in text_lower:
            found.add(canonical)
    for symptom in SYMPTOMS_LIST:
        if symptom.replace("_", " ") in text_lower:
            found.add(symptom)
    return list(found)

def compute_disease_score(symptoms_set, disease_info):
    primary = set(disease_info["primary"])
    secondary = set(disease_info.get("secondary", []))
    exclude = set(disease_info.get("exclude", []))
    if symptoms_set & exclude:
        return 0.0
    primary_matches = len(symptoms_set & primary)
    secondary_matches = len(symptoms_set & secondary)
    if primary_matches == 0:
        return 0.0
    primary_ratio = primary_matches / len(primary)
    score = (primary_ratio * 0.75) + (secondary_matches * 0.05)
    return min(score, 1.0)

def determine_severity(symptoms, answers):
    severe_count = 0
    moderate_count = 0
    for answer_val in answers.values():
        val_lower = str(answer_val).lower()
        for kw in SEVERITY_KEYWORDS["Severe"]:
            if kw in val_lower:
                severe_count += 1
        for kw in SEVERITY_KEYWORDS["Moderate"]:
            if kw in val_lower:
                moderate_count += 1
    high_severity_symptoms = {"chest_pain", "shortness_of_breath", "skin_rash"}
    if symptoms & high_severity_symptoms:
        severe_count += 1
    if severe_count >= 1:
        return "Severe"
    elif moderate_count >= 2:
        return "Moderate"
    return "Mild"

def confidence_label(score):
    if score >= 0.6:
        return "High"
    elif score >= 0.3:
        return "Medium"
    return "Low"

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

@app.route('/follow-up', methods=['POST'])
def follow_up():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No input provided'}), 400
    raw_symptoms = data.get('symptoms', [])
    symptoms = set()
    for s in raw_symptoms:
        normed = normalize_symptom(s)
        if normed:
            symptoms.add(normed)
    questions = []
    seen_ids = set()
    always_ask = [
        {"id": "severity_overall", "question": "How would you rate your overall condition?", "type": "select",
         "options": ["Mild – manageable, no significant distress", "Moderate – affecting daily activities", "Severe – need immediate medical attention"]},
        {"id": "duration_overall", "question": "How long have you been experiencing these symptoms?", "type": "select",
         "options": ["Less than 24 hours", "1–3 days", "3–7 days", "More than a week"]}
    ]
    for q in always_ask:
        if q["id"] not in seen_ids:
            questions.append(q)
            seen_ids.add(q["id"])
    for symptom in symptoms:
        if symptom in FOLLOW_UP_MAP:
            for q in FOLLOW_UP_MAP[symptom]:
                if q["id"] not in seen_ids:
                    questions.append(q)
                    seen_ids.add(q["id"])
    return jsonify({'questions': questions})

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No input provided'}), 400
    raw_symptoms = data.get('symptoms', [])
    description = data.get('description', '')
    answers = data.get('answers', {})
    age = data.get('age')
    gender = data.get('gender')
    symptoms = set()
    for s in raw_symptoms:
        normed = normalize_symptom(s)
        if normed:
            symptoms.add(normed)
    if description:
        text_symptoms = extract_symptoms_from_text(description)
        symptoms.update(text_symptoms)
    if not symptoms:
        return jsonify({'error': 'Please select or describe at least one symptom.'}), 400
    scores = {}
    for disease, info in DISEASE_RULES.items():
        score = compute_disease_score(symptoms, info)
        if score > 0:
            scores[disease] = score
    if not scores:
        scores = {"General Illness": 0.4}
        DISEASE_RULES["General Illness"] = {
            "description": "Based on your symptoms, this could be a general illness. Please consult a doctor for proper diagnosis.",
            "precautions": ["Rest well", "Stay hydrated", "Consult a doctor", "Monitor symptoms"],
            "diet": {
                "morning": ["Warm water with honey", "Light breakfast", "Fruits"],
                "lunch": ["Light dal and rice", "Curd", "Vegetables"],
                "dinner": ["Soup", "Light meal"],
                "snacks": ["Coconut water", "Banana"],
                "avoid": ["Spicy food", "Fried food"],
                "hydration": ["Drink 8 glasses of water daily", "Herbal teas"]
            },
            "remedies": ["Ginger tea", "Turmeric milk", "Rest and sleep", "Steam inhalation"]
        }
    sorted_diseases = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:3]
    predictions = []
    for disease, score in sorted_diseases:
        info = DISEASE_RULES[disease]
        predictions.append({
            "disease": disease,
            "confidence": confidence_label(score),
            "confidence_pct": round(score * 100, 1),
            "description": info.get("description", "")
        })
    top_disease = sorted_diseases[0][0]
    top_info = DISEASE_RULES[top_disease]
    severity = determine_severity(symptoms, answers)
    if top_disease not in ["General Illness"]:
        diet = top_info["diet"]
        precautions = top_info["precautions"]
        remedies = top_info["remedies"]
    else:
        diet = top_info["diet"]
        precautions = top_info["precautions"]
        remedies = top_info["remedies"]
    return jsonify({
        "predictions": predictions,
        "top_disease": top_disease,
        "severity": severity,
        "precautions": precautions,
        "diet": diet,
        "remedies": remedies
    })

@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No input provided'}), 400
    message = data.get('message', '').strip()
    history = data.get('history', [])
    if not message:
        return jsonify({'error': 'Message is required'}), 400
    detected_symptoms = extract_symptoms_from_text(message)
    greet_words = ["hello", "hi", "hey", "good morning", "good evening", "namaste"]
    if any(w in message.lower() for w in greet_words):
        reply = ("Hello! I'm NutriAI, your Smart Health Assistant. 🌿\n\n"
                 "Tell me what symptoms you're experiencing – for example: *'I have a fever and headache'* – "
                 "and I'll help predict possible conditions and suggest a personalized diet plan.\n\n"
                 "Or click **Start Full Analysis** for a detailed step-by-step assessment.")
        return jsonify({"reply": reply, "detected_symptoms": [], "suggest_full_analysis": False})
    msg_lower = message.lower()
    question_words = ["what should i eat", "what to eat", "diet for", "food for", "remedy", "remedies", "home remedy"]
    if any(w in msg_lower for w in question_words):
        for disease in DISEASE_RULES:
            if disease.lower() in msg_lower:
                info = DISEASE_RULES[disease]
                diet = info["diet"]
                reply = (f"**Diet recommendations for {disease}:**\n\n"
                         f"🌅 **Morning:** {', '.join(diet['morning'][:3])}\n"
                         f"🍽️ **Lunch:** {', '.join(diet['lunch'][:3])}\n"
                         f"🌙 **Dinner:** {', '.join(diet['dinner'][:2])}\n\n"
                         f"❌ **Avoid:** {', '.join(diet['avoid'][:4])}\n\n"
                         f"🌿 **Home Remedies:** {', '.join(info['remedies'][:2])}\n\n"
                         f"Want a full personalized analysis? Click **Start Full Analysis**!")
                return jsonify({"reply": reply, "detected_symptoms": [], "suggest_full_analysis": True})
    if detected_symptoms:
        symptoms_set = set(detected_symptoms)
        scores = {}
        for disease, info in DISEASE_RULES.items():
            score = compute_disease_score(symptoms_set, info)
            if score > 0:
                scores[disease] = score
        if scores:
            top = max(scores, key=scores.get)
            top_score = scores[top]
            symptom_names = [s.replace("_", " ") for s in detected_symptoms]
            reply = (f"I noticed you mentioned: **{', '.join(symptom_names)}**.\n\n"
                     f"Based on these symptoms, this could be consistent with **{top}** "
                     f"({'high' if top_score > 0.6 else 'moderate'} likelihood).\n\n"
                     f"However, I'd recommend a **Full Analysis** for a more accurate assessment, "
                     f"personalized diet plan, and home remedies. 🌿\n\n"
                     f"*Note: This is not a medical diagnosis. Please consult a doctor for serious symptoms.*")
            return jsonify({
                "reply": reply,
                "detected_symptoms": detected_symptoms,
                "suggest_full_analysis": True
            })
    context_from_history = ""
    for h in history[-3:]:
        if h.get("role") == "user":
            more = extract_symptoms_from_text(h.get("content", ""))
            detected_symptoms.extend(more)
    generic_replies = {
        "precaution": "For most health conditions, key precautions include: rest, staying hydrated, avoiding spicy/fried foods, and consulting a doctor if symptoms persist. Tell me your specific symptoms for tailored advice!",
        "doctor": "If symptoms are severe, persistent (>3 days), or include chest pain/shortness of breath, please seek immediate medical attention. I can help with diet and home remedies for mild conditions.",
        "help": "I can help you: 1) Identify possible conditions based on symptoms 2) Suggest personalized Indian diet plans 3) Recommend home remedies. Just describe your symptoms!"
    }
    for key, resp in generic_replies.items():
        if key in msg_lower:
            return jsonify({"reply": resp, "detected_symptoms": [], "suggest_full_analysis": False})
    reply = (f"I'm here to help! Could you describe your symptoms more specifically? "
             f"For example: 'I have a fever with body aches and fatigue since 2 days'. "
             f"The more detail you provide, the better I can assist you. 🌿\n\n"
             f"Or try **Start Full Analysis** for a step-by-step guided assessment.")
    return jsonify({"reply": reply, "detected_symptoms": [], "suggest_full_analysis": False})

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"NutriAI ML Service v2 starting on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
