# Deployment Guide

## Local Development

```bash
npm install
npm start          # opens http://localhost:3000
```

## Production Build

```bash
npm run build      # outputs to /build folder
```

---

## Deploy to Vercel (Recommended)

### Option A — Vercel CLI

```bash
npm install -g vercel
vercel             # follow prompts, auto-detects CRA
```

### Option B — GitHub + Vercel Dashboard

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Vercel auto-detects Create React App — just click **Deploy**
4. Your site is live in ~60 seconds

---

## Deploy to Netlify

### Option A — Netlify CLI

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=build
```

### Option B — Netlify Drop (no CLI)

1. Run `npm run build`
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `build/` folder into the browser
4. Site is instantly live

### Option C — GitHub + Netlify Dashboard

1. Push to GitHub
2. New Site → Import from Git → select repo
3. Build command: `npm run build`
4. Publish directory: `build`
5. Click Deploy

---

## Environment Notes

- No `.env` file needed — Tesseract.js runs 100% in the browser
- No server or API keys required
- Works on any static hosting provider (GitHub Pages, Cloudflare Pages, Firebase, etc.)

## GitHub Pages (alternative)

```bash
npm install --save-dev gh-pages
```

Add to `package.json`:
```json
"homepage": "https://<username>.github.io/<repo>",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d build"
}
```

Then run:
```bash
npm run deploy
```
