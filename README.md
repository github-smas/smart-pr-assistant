# 🚀 Smart Purchase Requisition Assistant — ProcureAI

> **AI-Powered Purchase Requisition Validation and Auto-Fill Agent**  
> An enterprise-grade GenAI assistant that streamlines procurement with real-time validation, predictive auto-fill, compliance checks, and a conversational NLP interface.

[![Node.js CI](https://github.com/YOUR_USERNAME/smart-pr-assistant/actions/workflows/deploy.yml/badge.svg)](https://github.com/YOUR_USERNAME/smart-pr-assistant/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start (Local)](#quick-start-local)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
  - [Render (Recommended — Free)](#render-recommended--free)
  - [Heroku](#heroku)
  - [Vercel](#vercel)
  - [Railway](#railway)
  - [Docker](#docker)
- [GitHub Setup](#github-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Tech Stack](#tech-stack)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

**ProcureAI** is a browser-based single-page application served by an Express.js backend. It simulates a full GenAI procurement assistant including:

- ✅ Real-time policy & budget compliance validation
- 🤖 NLP-based conversational assistant ("I need 10 laptops for Q2")
- 💡 Predictive auto-fill using historical procurement patterns
- 🚫 Restricted vendor/item detection with clickable alternatives
- 📊 Analytics dashboard (budget utilization, compliance trends, spend analysis)
- 📄 Audit-ready compliance report export

---

## Features

| Feature | Description |
|---------|-------------|
| **4-Step Requisition Wizard** | Guided form: Requester → Item & Vendor → Budget → Review |
| **Live Compliance Score** | 0–100% compliance bar updated as user fills the form |
| **Budget Overrun Detection** | Real-time check against departmental remaining budget |
| **Auto-Fill Engine** | Suggests items, vendors & quantities from historical patterns |
| **Cost-Saving Alternatives** | Highlights cheaper items in same category |
| **Restricted Item/Vendor Flags** | Instant alerts + one-click alternative suggestions |
| **AI Chatbot** | 10+ intents, typing animation, quick-reply chips |
| **Form Pre-Fill from Chat** | Chat intent → switches to form tab with fields populated |
| **Budget Utilization Chart** | Stacked bar chart per department |
| **Requisition Status Donut** | Approved / Pending / Rejected breakdown |
| **Compliance Trend Line** | 6-month policy & budget adherence trend |
| **Top Vendors by Spend** | Ranked vendor spend analysis |
| **Export Compliance Report** | Downloads a `.txt` audit-ready report |
| **Responsive Design** | Works on desktop, tablet, and mobile |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser (SPA)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │Dashboard │ │  Form    │ │  Chat    │ │History │ │
│  │(Chart.js)│ │(4 steps) │ │(NLP Bot) │ │(Table) │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│                                                      │
│  js/app.js → js/validation.js → js/autofill.js      │
│           → js/chatbot.js    → js/dashboard.js       │
│           → js/data.js (Mock Master Data)            │
└───────────────────────┬─────────────────────────────┘
                        │ HTTP
┌───────────────────────▼─────────────────────────────┐
│              server.js (Express.js)                  │
│  ┌──────────────────────────────────────────────┐   │
│  │  /health          → health check JSON         │   │
│  │  /api/requisitions → POST (stub → ERP/DB)     │   │
│  │  /*               → serves public/ (SPA)      │   │
│  └──────────────────────────────────────────────┘   │
│  Middleware: helmet · cors · compression · morgan    │
└─────────────────────────────────────────────────────┘
```

---

## Quick Start (Local)

### Prerequisites
- **Node.js** ≥ 18.0.0 → [Download](https://nodejs.org)
- **npm** ≥ 9.0.0 (bundled with Node.js)
- **Git** → [Download](https://git-scm.com)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/smart-pr-assistant.git
cd smart-pr-assistant

# 2. Install dependencies
npm install

# 3. Copy and configure environment variables
cp .env.example .env
# Edit .env if needed (defaults work for local dev)

# 4. Start the server
npm start

# 5. Open in browser
# → http://localhost:3500
```

**Development mode** (auto-restart on file change):
```bash
npm run dev   # Uses nodemon
```

---

## Project Structure

```
smart-pr-assistant/
│
├── public/                     # Frontend static assets (served by Express)
│   ├── index.html              # SPA entry point — all 5 tabs
│   ├── css/
│   │   └── styles.css          # Full design system (dark glassmorphism)
│   └── js/
│       ├── app.js              # Application orchestrator & routing
│       ├── data.js             # Mock master data (vendors, items, budgets)
│       ├── validation.js       # Real-time validation engine + formatCurrency
│       ├── autofill.js         # Predictive auto-fill & recommendations
│       ├── chatbot.js          # Conversational AI (NLP intent engine)
│       └── dashboard.js        # Analytics & Chart.js visualizations
│
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD: Build + Deploy to Render/Heroku
│
├── server.js                   # Express production server
├── package.json                # Dependencies & scripts
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules
├── Procfile                    # Heroku process declaration
├── render.yaml                 # Render.com deployment config
├── vercel.json                 # Vercel deployment config
└── README.md                   # This file
```

---

## Deployment

### Render (Recommended — Free)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` and configures everything
5. Click **Deploy** — your app will be live at `https://smart-pr-assistant.onrender.com`

**Or use the Deploy Hook** (for CI/CD auto-deploy):
- In Render dashboard → Settings → Deploy Hook → copy the URL
- Add as GitHub secret: `RENDER_DEPLOY_HOOK`

---

### Heroku

```bash
# Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
heroku login
heroku create smart-pr-assistant
git push heroku main
heroku open
```

**Add GitHub secrets for auto-deploy via CI:**
| Secret | Value |
|--------|-------|
| `HEROKU_API_KEY` | From Heroku Account → API Key |
| `HEROKU_APP_NAME` | `smart-pr-assistant` |
| `HEROKU_EMAIL` | Your Heroku email |

---

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

vercel login
vercel --prod
```

The `vercel.json` config handles all routing through the Express server.

---

### Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
2. Select this repo — Railway auto-detects Node.js
3. Set environment variable `NODE_ENV=production`
4. Done — Railway provides a public URL

---

### Docker

A `Dockerfile` for containerized deployment:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3500
ENV NODE_ENV=production
CMD ["node", "server.js"]
```

```bash
# Build and run
docker build -t smart-pr-assistant .
docker run -p 3500:3500 --env-file .env smart-pr-assistant
```

---

## GitHub Setup

```bash
# Initialize git (if not already)
cd smart-pr-assistant
git init
git add .
git commit -m "feat: initial commit — ProcureAI Smart PR Assistant"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/smart-pr-assistant.git
git branch -M main
git push -u origin main
```

### GitHub Secrets (for CI/CD)

Go to **Settings → Secrets and variables → Actions → New repository secret**:

| Secret Name | Purpose |
|-------------|---------|
| `RENDER_DEPLOY_HOOK` | Render auto-deploy webhook URL |
| `HEROKU_API_KEY` | Heroku API key for deployment |
| `HEROKU_APP_NAME` | Your Heroku app name |
| `HEROKU_EMAIL` | Your Heroku account email |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | `production` / `development` / `test` |
| `PORT` | `3500` | HTTP port the server listens on |
| `ALLOWED_ORIGINS` | `*` | Comma-separated CORS allowed origins |
| `ERP_API_BASE_URL` | — | Base URL for ERP integration (future) |
| `ERP_API_KEY` | — | API key for ERP system (future) |

---

## API Reference

### Health Check
```
GET /health
```
**Response:**
```json
{
  "status": "ok",
  "service": "smart-pr-assistant",
  "version": "1.0.0",
  "env": "production",
  "timestamp": "2024-11-25T10:30:00.000Z",
  "uptime": "42.5s"
}
```

### Submit Requisition (Stub)
```
POST /api/requisitions
Content-Type: application/json

{
  "requesterName": "Alice Johnson",
  "requesterEmail": "alice@company.com",
  "department": "D001",
  "itemId": "I001",
  "vendorId": "V001",
  "quantity": 5,
  "justification": "New hires onboarding — Q1 2025"
}
```
**Response (201):**
```json
{
  "success": true,
  "requisitionId": "REQ-1732530600000",
  "status": "pending",
  "submittedAt": "2024-11-25T10:30:00.000Z",
  "message": "Requisition submitted successfully and pending approval."
}
```

### Get Requisition Status
```
GET /api/requisitions/:id
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Server** | Node.js 20 + Express 4 |
| **Security** | Helmet, CORS |
| **Compression** | compression (gzip) |
| **Logging** | Morgan |
| **Frontend** | Vanilla HTML5 + CSS3 + ES6 Modules |
| **Charts** | Chart.js 4 (CDN) |
| **Icons** | Font Awesome 6 (CDN) |
| **Fonts** | Google Fonts — Inter |
| **CI/CD** | GitHub Actions |
| **Deployment** | Render / Heroku / Vercel / Railway |

---

## Roadmap

- [ ] **PostgreSQL integration** — persist requisitions to a real database
- [ ] **OpenAI API integration** — replace simulated NLP with GPT-4o
- [ ] **Voice input** — Web Speech API for accessibility
- [ ] **ERP connectors** — SAP Ariba, Oracle Fusion, Coupa webhooks
- [ ] **JWT Authentication** — user login, role-based access (Admin, Requester, Approver)
- [ ] **Email notifications** — NodeMailer for approval workflow emails
- [ ] **WebSocket** — real-time approval status push
- [ ] **Multi-language** — i18n support
- [ ] **PWA** — offline-capable Progressive Web App

---

## License

MIT © 2024 — See [LICENSE](LICENSE) for details.
