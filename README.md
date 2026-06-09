# Podiatry Clinical Pipeline

AI-powered patient intake and clinical decision support tool.

---

## How to Deploy to Vercel (Step by Step)

### Step 1 — Upload to GitHub
1. Go to github.com and create a free account if you don't have one
2. Click the "+" button → "New repository"
3. Name it "podiatry-pipeline" and click "Create repository"
4. Upload all these project files to the repository

### Step 2 — Deploy on Vercel
1. Go to vercel.com and sign up with your GitHub account
2. Click "Add New Project"
3. Select your "podiatry-pipeline" repository
4. Click "Deploy" — Vercel will build it automatically

### Step 3 — Add Your API Key (THIS IS THE IMPORTANT PART)
1. In Vercel, go to your project → "Settings" → "Environment Variables"
2. Click "Add New"
3. Name:  ANTHROPIC_API_KEY
4. Value: paste your key here (starts with sk-ant-)
5. Click "Save"
6. Go to "Deployments" and click "Redeploy"

Your app is now live at: yourprojectname.vercel.app

---

## Project Structure

podiatry-pipeline/
├── api/
│   └── recommend.js     ← Secure backend (holds your API key)
├── src/
│   ├── main.jsx         ← React entry point
│   └── App.jsx          ← Main application
├── index.html
├── package.json
├── vite.config.js
└── vercel.json

---

## How the Security Works

The API key is stored in Vercel's secure environment variables.
The browser never sees it. All AI requests go through /api/recommend.js
which runs on Vercel's servers and adds the key before calling Anthropic.
