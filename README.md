# 🛍️ Etsy POD Assistant

An AI-powered Etsy Print on Demand business assistant with:
- 🔍 Niche market research
- ✍️ SEO listing generator
- 📦 Order tracker
- 📈 AI business coach

Built with React + Vite, deployed on Vercel, powered by Claude AI.

---

## 🚀 Deploy to Vercel in 5 Minutes

### Step 1 — Get your Anthropic API Key
1. Go to **https://console.anthropic.com/**
2. Sign up / log in
3. Click **"API Keys"** → **"Create Key"**
4. Copy the key (starts with `sk-ant-...`)

---

### Step 2 — Upload to GitHub
1. Go to **https://github.com** and create a free account if you don't have one
2. Click **"New repository"** → name it `etsy-pod-assistant` → click **Create**
3. Upload all these project files to the repo (drag & drop in the GitHub UI)

---

### Step 3 — Deploy on Vercel
1. Go to **https://vercel.com** and sign up with your GitHub account
2. Click **"Add New Project"**
3. Select your `etsy-pod-assistant` repo → click **Import**
4. Leave all settings as default → click **Deploy**
5. Wait ~1 minute for it to build ✅

---

### Step 4 — Add your API Key (IMPORTANT)
Without this step the app won't work.

1. In Vercel, go to your project → **Settings** → **Environment Variables**
2. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-your-actual-key-here`
3. Click **Save**
4. Go to **Deployments** → click the three dots → **Redeploy**

Your app is now live at `https://your-project-name.vercel.app` 🎉

---

## 💻 Run Locally (Optional)

```bash
# Install dependencies
npm install

# Create your local env file
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# Start the dev server
npm run dev
```

Open http://localhost:5173

---

## 📁 Project Structure

```
etsy-pod-assistant/
├── api/
│   └── claude.js        ← Secure server proxy (hides your API key)
├── src/
│   ├── main.jsx         ← React entry point
│   └── App.jsx          ← Main app component
├── index.html           ← HTML shell
├── vite.config.js       ← Vite config
├── vercel.json          ← Vercel routing config
├── .env.example         ← Example env file
└── package.json         ← Dependencies
```

## 🔒 How the API Key is Protected

Your API key **never touches the browser**. Here's how it works:

```
Browser → /api/claude (Vercel Edge Function) → Anthropic API
                    ↑
         API key lives here (server only)
```

The `api/claude.js` file runs on Vercel's servers, reads the key from environment variables, and proxies the request. Users of your site cannot see your key.

---

## 💰 Cost

- **Vercel hosting:** Free (Hobby plan)
- **Anthropic API:** ~$0.003 per request (very cheap)
- **Domain (optional):** ~$10/year from Namecheap or Google Domains
