# V6 Indian Equity Research Platform

A free, dependency-free personal NSE/BSE research workspace hosted on GitHub Pages.

## Current application
- Watchlist import: newline, comma, semicolon, tab and Markdown-table formats; duplicates removed.
- Browser-local storage with migration from the earlier V4 data structure.
- Yahoo Finance daily OHLCV refresh for selected symbol or entire watchlist, using NSE `.NS` and BSE `.BO` ticker mapping. No API key required; tries Yahoo query1 then query2.
- Yahoo adjusted close is used for split/dividend-adjusted three-month momentum where Yahoo returns it. Yahoo does not provide Indian delivery percentage through this chart endpoint.
- Official NSE/BSE downloaded CSV import for market history when Yahoo data is missing or needs verification.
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
- Yahoo Finance is the primary source for daily price, volume and adjusted close. Market refresh is manually triggered. Yahoo's public chart endpoint is unofficial and may be rate-limited or changed.
- Yahoo Finance data availability varies by ticker and field. The browser may block direct requests because of CORS or network restrictions; in that case use the source links and CSV imports. No paid data key is configured.
- When Yahoo lacks quarterly financial statements, valuation details, shareholding, credit ratings or management strategy, use Screener as a secondary research source and verify material values against official NSE/BSE filings, rating-agency rationales, annual reports and company investor presentations. Enter/import the values and record source/date in the evidence register.
- NSE/BSE CSV import reads files selected by the user in the browser. It does not scrape exchange websites.
- This repository contains no broker credentials, trading execution, or server-side storage. Data is saved in the user's browser.

## Hosting
GitHub Pages deploys from `main` through `.github/workflows/pages.yml`. The workflow validates JavaScript syntax with `node --check app.js` before deployment.

App: https://karthichand.github.io/finance-tool/
Repository: https://github.com/karthichand/finance-tool
