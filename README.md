# V4 Indian Equity Research Platform

A dependency-free NSE/BSE equity research workspace hosted on GitHub Pages.

## Rebuild contents
- Plain JavaScript, HTML and CSS; no framework, package installation, CDN or build step.
- Watchlist importer supports newline, comma, semicolon, tab and Markdown-table pasted lists; duplicates are removed.
- Browser-local persistence, 8-quarter financial input, fundamental metrics, scoring, evidence register, CSV export and JSON backup/restore.
- Parser self-tests run at startup; GitHub Actions runs `node --check app.js` before deployment.
- Existing V4 local-storage key is retained for data migration where possible.

## Data limitations
This is not yet an autonomous stock research crawler. Financial statements, 8-quarter history, ratings and evidence need to be entered and checked against primary disclosures. The platform does not fabricate missing values. A market-data connector and filing ingestion pipeline are separate work and require a permitted, reliable data provider. The old optional Worker/Yahoo endpoint is not represented as a verified exchange feed.

## Hosting
GitHub Pages deploys from the `main` branch through `.github/workflows/pages.yml`. The repository must be public on GitHub Free, and Pages source should be set to GitHub Actions.

## Scoring
Growth 35%, Value 20%, Trend 20%, Volume 10%, Credit rating 15%. Missing factors use a neutral placeholder and lower confidence. The score is a screening aid, not investment advice.
