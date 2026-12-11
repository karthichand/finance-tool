# V4 Indian Equity Research Platform

A browser-based NSE/BSE equity research dashboard stored in this repository.

## Current implementation
- Default watchlist: 82 unique symbols supplied in this conversation, plus the original SUBROS, LT, RVNL, PRAJ and HEG.
- Local browser storage, eight-quarter financial entry, fundamentals, evidence register, deterministic scoring, confidence coverage, CSV export and backup/restore.
- Optional Cloudflare Worker quote proxy in `worker/`.

## Important limitations
The dashboard's current fundamentals, quarterly history, evidence register and credit ratings are **not automatically collected**. They must be entered and verified against source disclosures. The current dashboard does not yet perform autonomous filing extraction, cross-source reconciliation, credit-rating discovery or full 8-quarter financial ingestion. Do not treat missing inputs as facts.
The Worker retrieves price/volume history from Yahoo Finance's unofficial chart endpoint. It is not an exchange-authorized feed; availability, delay, coverage and terms may change. No paywalls or access controls are bypassed.

## Deploy quote Worker (optional)
1. Create a Cloudflare account and install Wrangler.
2. In a terminal, change directory to `worker/`.
3. Run `npx wrangler deploy`.
4. A free-tier quota applies; there is no unlimited-use guarantee. Review billing and usage limits in Cloudflare.

## Hosting
The GitHub Pages workflow is in `.github/workflows/pages.yml`. On GitHub Free, Pages generally requires a public repository. After changing repository visibility, open Settings → Pages and choose **GitHub Actions** as the deployment source. The workflow then deploys the static dashboard after a push to main.

## Scoring
Composite weights: Growth 35%, Value 20%, Trend 20%, Volume 10%, Credit 15%. Missing components are neutral-weighted for the total and reduce the confidence score. This is a screening framework, not investment advice.
