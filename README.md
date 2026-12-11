# Yearfluence — LinkedIn Wrapped of the Year

Yearfluence turns your LinkedIn profile ID, Profile PDF (`More → Save to PDF`), official LinkedIn Data Export (`.zip` / `.csv`), or pasted LinkedIn posts into **7 clean LinkedIn Wrapped cards** and a **1080×1620 downloadable PNG poster**.

## Key Features

- **Clean Typography & UI**: Built with `Plus Jakarta Sans`, crisp light porcelain surfaces, and LinkedIn Cobalt accents.
- **4 Ways to Generate Your Wrapped**:
  1. **Paste LinkedIn ID / URL** (`satyanadella`, `in/yourname`, `linkedin.com/in/yourname`)
  2. **Upload LinkedIn Profile PDF** (`More → Save to PDF` on any profile, parsed locally with `pdfjs-dist`)
  3. **Upload LinkedIn Data Export** (`Connections.csv`, `Shares.csv`, `Profile.csv`, `Reactions.csv`, `Skills.csv` or `.zip`)
  4. **Paste Real Posts** (analyzes your actual posts for Writing Age, Top Highlights, Themes, and Year-End Summary)
- **7 Interactive Cards** (View in All-Cards Grid or Story Mode):
  - Persona Summary (`2026 LinkedIn Persona`)
  - Top Posts & 52-Week Activity Heatmap
  - Writing Age & Linguistic Profile
  - Posting Cadence & Weekday Rhythm
  - 2026 Month-by-Month Timeline (`JAN`–`DEC`)
  - Network Orbit & Core Skills
  - Year-End Review Note
- **Optional Live API Enrichment**: Configure `RAPIDAPI_KEY`, `PROXYCURL_API_KEY`, or `SERPER_API_KEY` in `.env` (see `.env.example`).

## Run Locally

```bash
npm install
npm run build
npm run dev
```

Or run Vite + Express together in dev mode:

```bash
npm run dev:all
```
