import os
import pickle
import json
from flask import Flask, request, jsonify
from train_model import train_and_save_model

app = Flask(__name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')

FOOD_RECOMMENDATIONS = {
    'Flu': {
        'foods': ['Hot Chicken Soup', 'Citrus Fruits (Orange, Lemon)', 'Herbal Tea', 'Garlic', 'Ginger', 'Honey'],
        'description': 'Influenza is a contagious respiratory illness. Rest, hydration, and nutrient-rich foods can help your immune system fight back.'
    },
    'Cold': {
        'foods': ['Ginger Tea', 'Warm Water with Honey', 'Vitamin C Rich Foods', 'Turmeric Milk', 'Broth-based Soups', 'Elderberry'],
        'description': 'The common cold is a viral infection of the upper respiratory tract. Staying warm and hydrated with healing foods supports recovery.'
    },
    'Migraine': {
        'foods': ['Almonds', 'Spinach', 'Magnesium-rich Foods', 'Dark Leafy Greens', 'Avocado', 'Pumpkin Seeds'],
        'description': 'Migraines are intense headaches often accompanied by nausea. Foods rich in magnesium and B vitamins may help reduce frequency and severity.'
    }
}

def load_model():
    if not os.path.exists(MODEL_PATH):
        print("Training model for the first time...")
        train_and_save_model()
    with open(MODEL_PATH, 'rb') as f:
        return pickle.load(f)

model = load_model()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No input data provided'}), 400

    required_fields = ['fever', 'cough', 'fatigue', 'headache']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing field: {field}'}), 400
        if data[field] not in [0, 1]:
            return jsonify({'error': f'Field {field} must be 0 or 1'}), 400

    features = [[
        int(data['fever']),
        int(data['cough']),
        int(data['fatigue']),
        int(data['headache'])
    ]]

    disease = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]
    classes = model.classes_
    confidence = round(float(max(probabilities)) * 100, 1)

    recommendation = FOOD_RECOMMENDATIONS.get(disease, {
        'foods': ['Balanced diet', 'Plenty of water'],
        'description': 'Please consult a healthcare professional for personalized advice.'
    })

    return jsonify({
        'disease': disease,
        'confidence': confidence,
        'foods': recommendation['foods'],
        'description': recommendation['description']
    })

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"NutriAI ML Service starting on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
