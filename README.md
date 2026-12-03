# First National Bank (FNB) Mobile Banking Web App

A responsive full-stack React + Vite + TypeScript + Express banking web application featuring accounts management, instant payments & merchant checkout, virtual & physical card controls, Cash Back Rewards & spending insights, swipe-to-delete transaction history, and a Gemini-powered Customer Service Centre.

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your Gemini API key if you want the live AI Customer Service chatbot enabled:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   PORT=3000
   ```

3. **Run in development**
   ```bash
   npm run dev
   ```
   Opens on `http://localhost:3000`.

## Deploying to Web Hosting

### Option A: Full-Stack Node.js Hosting (Render, Railway, Fly.io, Cloud Run, VPS)
Recommended if you want the live `/api/support/chat` Customer Service AI endpoint active.

- **Node.js version:** `>= 22.18.0` (supports running `server.ts` natively with `node server.ts`)
- **Build Command:**
  ```bash
  npm install && npm run build
  ```
- **Start Command:**
  ```bash
  NODE_ENV=production npm start
  ```
- **Environment Variables:**
  - `NODE_ENV=production`
  - `GEMINI_API_KEY=<your-key>`
  - `PORT=3000` (or the port injected by your host)

### Option B: Static Web Hosting (Netlify, Vercel, Cloudflare Pages, Hostinger, cPanel)
All banking screens, login, accounts, payments, cards, rewards, swipe-to-delete ledger, CSV export, and offline Navigation FAQs work purely in the browser.

1. Run:
   ```bash
   npm install && npm run build
   ```
2. Upload the generated `dist/` folder to your static web host's public root (`public_html` on cPanel/Hostinger, or set Publish Directory to `dist` on Netlify/Vercel).
3. Configure SPA fallback so routes resolve to `index.html`.
