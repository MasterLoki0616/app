# AI Horse Racing Analysis MVP App

This repository includes a runnable web MVP for race analysis with live race ingestion from [tjk.org](https://www.tjk.org/).

## Run locally

```bash
python3 app_server.py
```

Then open: `http://localhost:4173`

## Features
- Pulls daily real race cards from TJK (`/api/races`) via `app_server.py`.
- Responsive UI with race selection, ranked predictions, and explanation panel.
- Turkish/English language toggle button.
- Watchlist modal with localStorage persistence.

## Files
- `app_server.py` — static server + `/api/races` live data endpoint (TJK scraping/parsing).
- `index.html` — app layout and controls.
- `styles.css` — styling for responsive layout/cards/modal.
- `app.js` — UI logic, i18n toggle, race rendering, watchlist.
- `docs/ai-horse-racing-mvp-spec.md` — product/technical spec.
