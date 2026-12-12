# V4 Indian Equity Research Platform

A free, dependency-free personal NSE/BSE research workspace hosted on GitHub Pages.

## Current application
- Watchlist import: newline, comma, semicolon, tab and Markdown-table formats; duplicates removed.
- Browser-local storage with migration from the earlier V4 data structure.
- TejHQ end-of-day OHLCV refresh for selected symbol or entire watchlist. Optional key stays in sessionStorage only.
- TejHQ adjusted prices and delivery percentage when a free API key is supplied.
- Official NSE/BSE downloaded CSV import for market history; no exchange website scraping and no Yahoo Finance feed.
- Six-quarter revenue, PAT, EPS, operating margin, cash-from-operations and net-debt history; manual entry or CSV import.
- Fundamental inputs: P/E, sector P/E, EV/EBITDA, P/B, ROE, ROCE, margins, leverage, interest cover, cash/debt, promoter holding and pledge.
- Historical 3/5/10-year CAGR and expected CAGR comparison against a 12% reference target.
- Evidence register for annual reports, investor presentations, management commentary, strategy, rating reports and corporate filings.
- Weighted score, factor coverage, confidence, screening signal, CSV export and full JSON backup/restore.

## Scoring model
| Factor | Weight |
|---|---:|
| Growth | 25% |
| Quality | 15% |
| Valuation | 20% |
| Balance sheet & cash flow | 15% |
| Momentum | 15% |
| Volume & delivery | 10% |

Each factor is scored from 0 to 100 using the populated inputs. The composite is reweighted over available factors; factor coverage is shown separately. Signals are shown only when coverage is at least 40%; below that, the numeric score is labelled provisional. The model is a screening framework, not a forecast or a buy/sell instruction.

## Data boundaries
- TejHQ supplies end-of-day market data, not quarterly financial statements. Market refresh is manually triggered.
- The free TejHQ API key has provider request limits and personal/private-use terms. Do not share the key, publish raw data, or make this dashboard a public multi-user data service.
- Quarterly financial statements, credit ratings, management strategy, historical CAGRs and expected CAGR must be checked against primary company disclosures and entered/imported by the user.
- NSE/BSE CSV import reads files selected by the user in the browser. It does not scrape exchange websites.
- This repository contains no broker credentials, trading execution, or server-side storage. Data is saved in the user's browser.

## Hosting
GitHub Pages deploys from `main` through `.github/workflows/pages.yml`. The workflow validates JavaScript syntax with `node --check app.js` before deployment.

App: https://karthichand.github.io/finance-tool/
Repository: https://github.com/karthichand/finance-tool
