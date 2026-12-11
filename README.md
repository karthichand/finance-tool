# V4 Indian Equity Research Platform

A browser-based NSE/BSE equity research dashboard.

## V4 scope
- Initial watchlist: SUBROS, LT, RVNL, PRAJ, HEG.
- Paste/import multiple NSE or BSE codes.
- Transparent, deterministic five-factor score and recommendation.
- Eight-quarter financial workspace, TTM calculations, valuation, balance-sheet, cash-flow, trend and volume fields.
- Source register, evidence status, discrepancy flags, confidence score and CSV export.

## Important data limitation
This repository's first build is a browser application. It does not fabricate market or financial data and does not claim that a button can access blocked/licensed exchange feeds. Automated live research requires a deployed server-side data connector with permitted source access, caching, rate limits and credentials where required. No paid API is configured.

## Run
Open index.html in a modern browser, or use GitHub Pages after enabling it in repository settings. Watchlist and entered research values are stored in browser local storage.

## Privacy and costs
The app makes no paid API calls. Browser-local data stays in that browser profile. Do not enter confidential or account credentials.
