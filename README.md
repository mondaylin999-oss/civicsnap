# CivicSnap

Citizen issue reporter with an AI action trigger. Built for **Vibe-A-Thon 2026**.

A resident describes a neighbourhood problem in plain words and may attach a photo. **Analyze with AI** classifies the category, suggests urgency, routes the report to a department, and drafts a formal complaint. Reports appear on a community board with filters, upvotes, and status updates.

The app runs locally with no paid services. The AI trigger uses an offline classifier by default. If `GROQ_API_KEY` or `GEMINI_API_KEY` is set on the server, the same endpoint calls that live model and falls back to the offline classifier if the call fails.

## Run locally

Requirements: Node.js 20 or newer.

```bash
cd civicsnap
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

Demo data is seeded in the browser on first load. Use **Restore demo data** to reset the board.

### Production-style local run

```bash
npm install
npm run build
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

### Optional live AI (Level 2)

Copy no secrets into the repo. For a local live call:

```bash
GROQ_API_KEY=your_key npm run dev
```

or

```bash
GEMINI_API_KEY=your_key npm run dev
```

Without a key, Analyze with AI still works.

## Main workflow

1. Open the app and read the seeded community board.
2. Describe an issue, add a location, optionally attach a photo.
3. Click **Analyze with AI**. Watch the loading steps, then review category, urgency, department, and the drafted complaint.
4. Click **Post to community board**.
5. Filter by category or status, upvote a report, and change a status to In progress or Resolved.

## Deploy on Vercel

This zip cannot deploy the app. After you put the project in a public GitHub repository:

1. Create a free Vercel account at [https://vercel.com](https://vercel.com).
2. Click **Add New… → Project** and import the GitHub repository.
3. Set the project root to the CivicSnap folder if the repo contains more than this app.
4. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
5. Optional Level 2: in **Settings → Environment Variables**, add `GROQ_API_KEY` or `GEMINI_API_KEY`. Do not put the key in frontend code.
6. Deploy. Vercel serves the Vite build and the serverless function at `api/analyze.js`.
7. Open the live URL, run **Analyze with AI**, and confirm the community board still loads.

`vercel.json` rewrites non-API routes to `index.html`. The analyze function keeps any API key on the server.

## Vibe Log

Required README section for Vibe-A-Thon. The official page does not define the Vibe Log fields, so this log records tools, prompts, iterations, and fixes.

### Tools

- Cursor / Grok coding assistant for scaffolding, UI, and the analyze endpoint
- Vite + React + TypeScript for the frontend
- Offline keyword classifier as the default AI action trigger
- Optional Groq or Gemini only when a server key is present

### Prompts used while building

1. "Build a civic issue reporter with a report form, an Analyze with AI button, a loading animation, and structured sample results for category, urgency, department, and a drafted complaint."
2. "Keep the AI key server-side. Default to a mock classifier so the demo runs with no paid API. If Groq or Gemini is configured, call it and fall back to the mock on failure."
3. "Add a community board with category and status filters, upvotes, and status updates. Seed demo reports in localStorage."
4. "Write exact local run steps and Vercel deploy steps. Do not deploy from this zip."

### Iterations

1. First pass: form plus mock JSON results with no board. Too thin for a demo.
2. Added seeded reports, filters, upvotes, and status changes so a reviewer can use the board immediately.
3. Moved analysis behind `/api/analyze` so local Vite and Vercel share one trigger.
4. Added photo resize before localStorage so a large phone photo does not fill the browser store.
5. Added a live-model path that never blocks the offline demo.

### Fixes

- Analyze refuses descriptions shorter than 8 characters instead of posting an empty complaint.
- Preview and production local servers both handle `/api/analyze`, so `npm start` works without Vercel.
- Live AI errors return the offline result with a note, so a bad key does not break Round 1.
- Demo restore resets reports and upvote memory.

### AI levels

- **Level 1 (default):** functional mock interaction, loading animation, structured results.
- **Level 2 (optional):** live Groq or Gemini when a server environment key is set.

## Limitations

- Reports live in the browser's localStorage. They are not shared across devices.
- Photo analysis uses the text description. The photo is stored for the board and noted in the complaint; the offline classifier does not inspect pixels.
- This repository zip is not a Vercel deployment.

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/civicsnap/.

To rebuild the Pages demo after a UI change:

```bash
npm install
npm run build:pages
```

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root still runs with its own local server, as described above.
