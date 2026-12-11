# Yearfluence — LinkedIn Wrapped of the Year

Yearfluence turns your LinkedIn profile ID, Profile PDF (`More → Save to PDF`), official LinkedIn Data Export (`.zip` / `.csv`), or pasted LinkedIn posts into **7 Cleve-inspired LinkedIn Wrapped cards** and a **1080×1620 downloadable PNG poster**.

## Key Features

- **Unified Typography & Theme**: Clean `Jersey 20` display headers + `M PLUS 1 Code` UI/body typography with warm espresso-to-amber gradients.
- **4 Ways to Generate Your Wrapped**:
  1. **Paste LinkedIn ID / URL** (`satyanadella`, `in/yourname`, `linkedin.com/in/yourname`)
  2. **Upload LinkedIn Profile PDF** (`More → Save to PDF` on any profile, parsed locally with `pdfjs-dist`)
  3. **Upload LinkedIn Data Export** (`Connections.csv`, `Shares.csv`, `Profile.csv`, `Reactions.csv`, `Skills.csv` or `.zip`)
  4. **Paste Real Posts** (analyzes your actual posts for Writing Age, Top Bangers, Themes, and Year-End Letter)
- **7 Interactive Cards** (View in All-Cards Grid or Story Mode):
  - RPG Trading-Card Persona (`THE ALWAYS ONLINE` / `THE SHIPPER` / etc.)
  - Your 2026 Bangers (52-week Heatmap + Top 3 Posts Podium)
  - Archetype Roast Card
  - Your Writing Age
  - 2026 Month-by-Month Timeline (`JAN`–`DEC`)
  - Network Gravity & Top Skills
  - Personalized Year-End Letter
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
