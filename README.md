<div align="center">

# 🏥 NutriAI — AI-Powered Indian Health Assistant

**An intelligent health chatbot that diagnoses symptoms, suggests personalized Indian diet plans, and recommends Ayurvedic home remedies.**

[![GitHub](https://img.shields.io/badge/GitHub-NutriAI-181717?style=for-the-badge&logo=github)](https://github.com/Mavericengg2027/NutriAI)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-Flask-3776AB?style=for-the-badge&logo=python)](https://python.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org)
[![Groq](https://img.shields.io/badge/AI-Groq%20Llama%203.3-FF6B35?style=for-the-badge)](https://groq.com)

</div>

---

## 📌 What is NutriAI?

NutriAI is an AI-powered health assistant designed specifically for **Indian users**. Describe your symptoms in **English, Hindi, or Hinglish**, and NutriAI will:

- 🔍 **Diagnose** possible conditions from a curated Indian disease database
- 🍽️ **Suggest** a personalized Indian diet plan (morning / lunch / dinner)
- 🌿 **Recommend** Ayurvedic home remedies
- ⚠️ **Assess** severity and advise when to see a doctor
- 💬 **Chat** naturally — just like talking to a doctor friend

> ⚠️ *NutriAI provides health guidance only — NOT a medical diagnosis. Always consult a qualified doctor for serious conditions.*

---

## 🎯 Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **Agentic AI Diagnosis** | Two-phase workflow — asks follow-up if vague, gives full report if detailed |
| 🌐 **Multilingual** | Responds in English, Hindi (हिंदी), or Hinglish |
| ⚡ **Real-time Streaming** | Responses appear token-by-token (like ChatGPT) via SSE |
| 👤 **Patient Profile** | Personalize advice with age, gender, weight, medical history |
| 📚 **16 Indian Diseases** | Dengue, Malaria, Typhoid, Jaundice, Diabetes, and more |
| 🌿 **Ayurvedic Remedies** | Traditional Indian home remedies for every condition |
| 💬 **Chat History** | Multiple consultations saved in sidebar |
| 📱 **Responsive Design** | Works on mobile and desktop |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     USER (Browser)                       │
└────────────────────────┬────────────────────────────────┘
                         │ React Frontend (Vite)
                         │ Port 5173 (dev) / 8080 (prod)
┌────────────────────────▼────────────────────────────────┐
│              Node.js + Express Backend                   │
│                     Port 8080                           │
│  ┌─────────────────┐    ┌──────────────────────────┐   │
│  │  Disease KB     │    │    Groq API (Free LLM)   │   │
│  │  disease-db.js  │    │  llama-3.3-70b (Main)    │   │
│  │  16 diseases    │    │  llama-3.1-8b (Extract)  │   │
│  └─────────────────┘    └──────────────────────────┘   │
└────────────────────────┬────────────────────────────────┘
                         │ Proxy /api/predict
┌────────────────────────▼────────────────────────────────┐
│           Python Flask ML Service (Optional)            │
│           Port 5001 — Rule-based prediction             │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** + **Vite** — Fast modern UI
- **Framer Motion** — Smooth animations
- **Lucide React** — Beautiful icons
- **Vanilla CSS** — 807 lines of custom dark-mode styling

### Backend
- **Node.js** + **Express.js** — REST API server
- **OpenAI SDK** — Groq API interface (OpenAI-compatible)
- **SSE (Server-Sent Events)** — Real-time streaming

### AI / ML
- **Groq API** (FREE) — `llama-3.3-70b-versatile` for responses
- **Groq API** (FAST) — `llama-3.1-8b-instant` for symptom extraction
- **Python Flask** — Rule-based ML microservice
- **scikit-learn** — RandomForestClassifier model

---

## 📁 Project Structure

```
NutriAI/
└── local-app/
    ├── backend/
    │   ├── server.js          ← Express API + AI orchestration
    │   ├── disease-db.js      ← 16 Indian diseases knowledge base
    │   ├── .env.example       ← Environment variables template
    │   └── package.json
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── pages/Home.jsx ← Main chat interface
    │   │   ├── index.css      ← All styles (dark mode)
    │   │   └── utils.js       ← Markdown renderer
    │   ├── index.html
    │   └── package.json
    │
    └── ml/
        ├── app.py             ← Flask prediction API
        ├── disease_data.py    ← Medical rules & symptom maps
        ├── train_model.py     ← Model training script
        ├── model.pkl          ← Pre-trained RandomForest
        └── requirements.txt
```

---

## 🤖 How the AI Works

NutriAI uses a **3-step intelligent pipeline**:

```
User Input → [Step 1] Symptom Extraction (8B model, fast)
           → [Step 2] Knowledge Base Matching (regex scoring)
           → [Step 3] Response Generation (70B model, smart)
           → Streamed back to user in real-time
```

### Two-Phase Diagnostic Workflow

| Phase | When | What happens |
|-------|------|-------------|
| **Phase 1: Diagnostic** | Vague / short input | Asks ONE clarifying question |
| **Phase 2: Treatment** | Detailed symptoms | Full diagnosis + diet + remedies |

---

## 🌿 Disease Knowledge Base (16 Diseases)

| Disease | Hindi | Severity |
|---------|-------|---------|
| Dengue Fever | डेंगू बुखार | 🔴 High |
| Malaria | मलेरिया | 🔴 High |
| Typhoid | टाइफाइड | 🔴 High |
| Jaundice | पीलिया | 🔴 High |
| Pneumonia | निमोनिया | 🔴 High |
| Hypertension | उच्च रक्तचाप | 🔴 High |
| Gastroenteritis | पेट की बीमारी | 🟡 Medium |
| Diabetes | मधुमेह | 🟡 Medium |
| Anemia | खून की कमी | 🟡 Medium |
| Migraine | माइग्रेन | 🟡 Medium |
| Sciatica | साइटिका | 🟡 Medium |
| Arthritis | गठिया | 🟡 Medium |
| Cervical Spondylosis | सर्वाइकल | 🟡 Medium |
| Common Cold / Flu | सर्दी-जुकाम | 🟢 Low |
| Acidity / GERD | एसिडिटी | 🟢 Low |
| Muscle Strain | मांसपेशियों में खिंचाव | 🟢 Low |

---

## 💻 Local Setup (Run on Your Computer)

### Prerequisites
- Node.js 18+
- Python 3.11+
- Free [Groq API Key](https://console.groq.com) (takes 2 minutes)

### Step 1 — Clone & Setup
```bash
git clone https://github.com/Mavericengg2027/NutriAI.git
cd NutriAI/local-app
```

### Step 2 — Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

**`.env` file:**
```env
GROQ_API_KEY=your_groq_api_key_here
NODE_ENV=development
```

### Step 3 — Start Backend
```bash
node server.js
# ✅ Running at http://localhost:8080
```

### Step 4 — Start Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
# ✅ Open http://localhost:5173
```

### Step 5 — Start ML Service (optional, new terminal)
```bash
cd ml
pip install -r requirements.txt
python app.py
# ✅ Running at http://localhost:5001
```

---

## 🌍 Deployment

### Deploy on Render.com (FREE)
1. Go to [render.com](https://render.com) → New → Web Service
2. Connect this GitHub repo
3. Use these settings:

| Setting | Value |
|---------|-------|
| Root Directory | `local-app/backend` |
| Environment | `Node` |
| Build Command | `npm install` |
| Start Command | `node server.js` |
| Instance Type | Free |

4. Add environment variables:
   - `GROQ_API_KEY` → your key
   - `NODE_ENV` → `production`

5. Before deploying, build the frontend:
```bash
cd local-app/frontend
npm run build
mkdir -p ../backend/public
cp -r dist/* ../backend/public/
git add . && git commit -m "built frontend" && git push
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/openai/conversations` | Create conversation |
| `POST` | `/api/openai/conversations/:id/messages` | Send message (streams response) |
| `DELETE` | `/api/openai/conversations/:id` | Delete conversation |
| `POST` | `/api/predict` | ML disease prediction |
| `POST` | `/api/follow-up` | Get follow-up questions |

---

## 📊 Project Stats

| Metric | Value |
|--------|-------|
| Total Lines of Code | ~2,623 |
| Diseases in Knowledge Base | 16 |
| Supported Languages | 3 (English, Hindi, Hinglish) |
| AI Models Used | 2 (Groq 70B + 8B) |
| API Cost | **FREE** (Groq free tier) |

---

## 🔮 Future Improvements

- [ ] Persistent database (PostgreSQL) for conversation storage
- [ ] User authentication & login
- [ ] Voice input support
- [ ] PDF health report export
- [ ] Expanded ML model with larger dataset
- [ ] Mobile app (React Native)

---

## ⚠️ Disclaimer

NutriAI is an AI-powered health information tool built for educational purposes. It is **not** a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.

---

<div align="center">

**Made with ❤️ for Indian Healthcare**

*NutriAI v1.0 — Built by Abhi*

</div>
