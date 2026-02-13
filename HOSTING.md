# MiniPC Hub — Free Hosting Guide

This document covers how to deploy MiniPC Hub on popular free hosting platforms, along with a comparison to help you choose the best option.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Hosting Platforms](#hosting-platforms)
   - [Vercel](#1-vercel)
   - [Netlify](#2-netlify)
   - [GitHub Pages](#3-github-pages)
   - [Cloudflare Pages](#4-cloudflare-pages)
   - [Render](#5-render-static-site)
   - [Surge.sh](#6-surgesh)
3. [Platform Comparison](#platform-comparison)
4. [Recommendation](#recommendation)

---

## Prerequisites

Before deploying, ensure you can build the project locally:

```bash
npm install
npm run build
```

This produces a `dist/` folder containing the static site. All platforms below serve this folder.

> **Note:** MiniPC Hub is a fully static SPA (Single Page Application) with no backend. Any static hosting platform will work.

---

## Hosting Platforms

### 1. Vercel

**Best for:** Easiest deployment, great developer experience

**Setup (Git integration — recommended):**
1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [vercel.com](https://vercel.com) and sign in with your Git provider
3. Click "Add New Project" → Import your repository
4. Vercel auto-detects Vite — no configuration needed
5. Click "Deploy"

**Setup (CLI):**
```bash
npm i -g vercel
vercel login
vercel          # follow the prompts
```

**Configuration (if needed):** Create `vercel.json` in project root:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

> Note: Since this app uses `HashRouter`, the rewrite rule is optional but good practice.

**Free tier limits:** 100 GB bandwidth/month, 100 deployments/day, serverless functions included.

---

### 2. Netlify

**Best for:** Feature-rich free tier, form handling, easy rollbacks

**Setup (Git integration — recommended):**
1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [netlify.com](https://netlify.com) and sign in
3. Click "Add new site" → "Import an existing project"
4. Select your repository
5. Build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Click "Deploy site"

**Setup (CLI):**
```bash
npm i -g netlify-cli
netlify login
netlify init     # link to your repo
netlify deploy --prod --dir=dist
```

**Configuration:** Create `netlify.toml` in project root:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Free tier limits:** 100 GB bandwidth/month, 300 build minutes/month, 1 concurrent build.

---

### 3. GitHub Pages

**Best for:** Zero-cost, no extra account needed if you already use GitHub

**Setup (GitHub Actions — recommended):**

1. In your repo, go to Settings → Pages → Source → "GitHub Actions"

2. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - uses: actions/deploy-pages@v4
```

3. Update `vite.config.ts` — add `base` for your repo name:
```ts
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

> **Important:** Since the app uses `HashRouter`, routing works out of the box on GitHub Pages without any 404.html workaround.

**Free tier limits:** 100 GB bandwidth/month, 1 GB storage, public repos only (free tier), 10 builds/hour.

---

### 4. Cloudflare Pages

**Best for:** Fastest global CDN, unlimited bandwidth on free tier

**Setup:**
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → "Workers & Pages"
2. Click "Create" → "Pages" → "Connect to Git"
3. Select your repository
4. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Click "Save and Deploy"

**Setup (CLI):**
```bash
npm i -g wrangler
wrangler login
wrangler pages deploy dist --project-name=minipc-hub
```

**Free tier limits:** Unlimited bandwidth, 500 builds/month, 1 concurrent build, 25 MB max file size.

---

### 5. Render (Static Site)

**Best for:** Simple setup, auto-deploy from Git

**Setup:**
1. Go to [render.com](https://render.com) and sign in
2. Click "New" → "Static Site"
3. Connect your repository
4. Build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click "Create Static Site"

**Configuration:** Add rewrite rule in Render dashboard:
- Source: `/*`
- Destination: `/index.html`
- Action: Rewrite

**Free tier limits:** 100 GB bandwidth/month, auto-deploy from Git, custom domains supported.

---

### 6. Surge.sh

**Best for:** Fastest CLI deployment, no account UI needed

**Setup:**
```bash
npm i -g surge
npm run build
cd dist
cp index.html 200.html   # SPA fallback
surge                     # follow prompts, pick a subdomain
```

**Free tier limits:** Unlimited publishing, basic SSL, custom domains, no build pipeline (manual deploys only).

---

## Platform Comparison

| Feature | Vercel | Netlify | GitHub Pages | Cloudflare Pages | Render | Surge.sh |
|---|---|---|---|---|---|---|
| **Bandwidth (free)** | 100 GB/mo | 100 GB/mo | 100 GB/mo | **Unlimited** | 100 GB/mo | Unlimited |
| **Build minutes** | — | 300/mo | 2,000/mo | 500 builds/mo | 500/mo | Manual only |
| **Auto-deploy from Git** | Yes | Yes | Yes (Actions) | Yes | Yes | No |
| **Custom domain** | Yes | Yes | Yes | Yes | Yes | Yes |
| **SSL/HTTPS** | Auto | Auto | Auto | Auto | Auto | Auto |
| **Preview deploys (PRs)** | Yes | Yes | No | Yes | No | No |
| **Global CDN** | Yes | Yes | Yes (Fastly) | **Best (300+ PoPs)** | Yes | Basic |
| **Rollback** | Instant | Instant | Re-run action | Instant | Instant | Manual |
| **Setup difficulty** | Very easy | Very easy | Moderate | Easy | Easy | Very easy |
| **Build speed** | Fast | Moderate | Moderate | Fast | Moderate | N/A |
| **Analytics (free)** | Basic | No | No | **Yes (Web Analytics)** | No | No |
| **Team collaboration** | 1 member | 1 member | Unlimited (public) | Unlimited | 1 member | N/A |
| **Max file size** | 50 MB | — | 100 MB | 25 MB | — | — |

### Performance Ranking (CDN speed)

1. **Cloudflare Pages** — 300+ edge locations, fastest global delivery
2. **Vercel** — Edge network optimized for frontend frameworks
3. **Netlify** — Solid CDN with good global coverage
4. **GitHub Pages** — Fastly CDN, reliable
5. **Render** — Good but fewer edge locations
6. **Surge.sh** — Basic CDN

### Developer Experience Ranking

1. **Vercel** — Zero-config for Vite, excellent dashboard
2. **Netlify** — Rich feature set, great docs
3. **Cloudflare Pages** — Growing ecosystem, fast builds
4. **Surge.sh** — Simplest CLI workflow
5. **Render** — Clean UI, straightforward
6. **GitHub Pages** — Requires Actions config

---

## Recommendation

| Scenario | Best Choice |
|---|---|
| **Just get it online fast** | **Vercel** or **Surge.sh** |
| **Production project with team** | **Vercel** or **Netlify** |
| **Maximum free bandwidth** | **Cloudflare Pages** |
| **Already using GitHub, no extra accounts** | **GitHub Pages** |
| **Best global performance** | **Cloudflare Pages** |
| **Need preview deploys for PRs** | **Vercel**, **Netlify**, or **Cloudflare Pages** |

### TL;DR for Managers

**Use Vercel** for the fastest, zero-friction setup. **Use Cloudflare Pages** if you expect high traffic (unlimited free bandwidth). Both offer auto-deploy on every `git push`, HTTPS, custom domains, and instant rollbacks — all for free.

---

## Troubleshooting

**Blank page after deploy?**
- Check that `base` in `vite.config.ts` matches your deploy path (needed for GitHub Pages subpath deployments)
- This app uses `HashRouter` so most routing issues are avoided

**Assets not loading (404)?**
- Ensure the build output directory is set to `dist`
- Check that the build command is `npm run build`

**Custom domain setup?**
- All platforms above support custom domains for free
- Point your domain's DNS (CNAME or A record) to the platform's provided address
- SSL certificates are provisioned automatically (usually within minutes)
