# NutriAI - Local App (Deploy-Ready Version)

## 📁 Structure
```
local-app/
├── backend/     → Express.js API server (Node.js)
├── frontend/    → React + Vite UI
└── ml/          → Python Flask ML service
```

---

## 🚀 Deploy on Railway (Free)

### Step 1: Push to GitHub
Push the entire `local-app/` folder to a new GitHub repo.

### Step 2: Deploy Backend on Railway
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → select `backend/` as root directory
3. Set environment variables:
   ```
   GROQ_API_KEY=gsk_your_key_here
   NODE_ENV=production
   ```
4. Railway auto-detects Node.js and runs `npm start`

### Step 3: Build Frontend & Add to Backend
The frontend needs to be built and placed in `backend/public/`:
```bash
cd frontend
npm install
npm run build
# Copy dist/ contents to ../backend/public/
```
Or use Railway's build command:
```
cd frontend && npm install && npm run build && cp -r dist/* ../backend/public/
```

### Step 4: Deploy ML Service on Railway
1. New Service → select `ml/` folder
2. Railway detects Python → runs `python app.py`
3. Set env: `ML_PORT=5001`
4. Copy the internal URL and set it in backend env:
   ```
   ML_SERVICE_URL=https://your-ml-service.railway.app
   ```

---

## 💻 Run Locally (for testing)

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
npm run dev
```

### Frontend (in a new terminal)
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

### ML Service (in a new terminal)
```bash
cd ml
pip install -r requirements.txt
python app.py
# Runs on port 5001
```

---

## 🔑 Getting Free Groq API Key
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up / Login
3. Go to **API Keys** → **Create API Key**
4. Copy the `gsk_...` key into your `.env` file (or Render/Railway environment variables)

## 🌐 Live Deployment
- Hosted on Render: [https://nutriai-gcm1.onrender.com/](https://nutriai-gcm1.onrender.com/)
