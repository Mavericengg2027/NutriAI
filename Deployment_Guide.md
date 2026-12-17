# NutriAI: GitHub Upload & Deployment Guide 🚀

Congratulations on completing the MVP! Here is the exact step-by-step process you need to follow to push this to your GitHub and make it LIVE on the internet.

---

## 🔒 1. Are my files saved?
**YES!** Do not worry. Every single change we made (Agentic AI, new Python scripts, updated Node JS backend) is permanently saved on your physical Hard Drive (`/home/abhi/Downloads/Health-Advisor-AI-1`). Even if you close VS Code, restart your PC, or copy this folder to a pen-drive—your code is 100% saved!

---

## 🐙 2. How to Upload to GitHub

Before uploading, let's set up your Git identity and push the code:

1. Open a new terminal in your project folder (`Health-Advisor-AI-1`).
2. Run these commands sequentially:
```bash
# Seteup your git name and email (only needed once)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Initialize, Add & Commit your latest code
git add .
git commit -m "NutriAI Final Version Complete"
```
3. Go to [GitHub.com](https://github.com) and click **"New Repository"**. Name it `NutriAI`.
4. After creating, copy the 3 lines of code it gives you under *"…or push an existing repository from the command line"*.
5. Paste those 3 lines in your terminal. **Done! The code is on GitHub.**

---

## 🌍 3. How to Deploy (Make it live on the internet)

Since your `server.js` already has code to serve the frontend via `express.static("public")`, we can host the **ENTIRE APP for FREE** on **Render.com**. 

### Step A: Prepare the Code
In your terminal, you need to build the React frontend and put it in the backend so the Node server can serve it to the world:
```bash
# Go to frontend folder
cd local-app/frontend

# Install dependencies and build the production React app
npm install
npm run build

# Move the built files to the backend public folder
mkdir -p ../backend/public
cp -r dist/* ../backend/public/
```
*Note: Make sure to commit these new `public/` files to GitHub with another `git add .` -> `git commit -m "built frontend"` -> `git push`.*

### Step B: Host on Render.com (100% Free)
1. Go to [Render.com](https://render.com) and create a free account using your GitHub.
2. Click **New +** -> **Web Service**.
3. Connect your `NutriAI` GitHub repository.
4. Fill in the exact settings below:
   - **Name:** NutriAI
   - **Root Directory:** `local-app/backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** `Free`
5. **CRITICAL STEP (Environment Variables):**
   Scroll down to Environment Variables and add these exactly as they are in your local `.env`:
   - Key: `GROQ_API_KEY` | Value: `your-groq-api-key-here`
   - Key: `NODE_ENV` | Value: `production`
6. Click **Create Web Service**. 

🎉 **Your app is LIVE!**
- **Live Render URL:** [https://nutriai-gcm1.onrender.com/](https://nutriai-gcm1.onrender.com/)
- **Automated Keep-Alive:** `.github/workflows/keep-alive.yml` pings `https://nutriai-gcm1.onrender.com/api/health` every 10 minutes via GitHub Actions so the free-tier Render instance stays warm.
