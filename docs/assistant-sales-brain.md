# DARMA assistant — sales brain v1

The approved Design B client and the storefront remain unchanged. The existing model, API key and local onboarding remain in place.

## Install on the existing server (after approved PR merge)
From the fetched, verified release checkout at `/opt/darmawear-store`:
```sh
docker exec -i darmawear-admin node --input-type=module - < cms/install-assistant.mjs
bash deploy/update-storefront.sh "$(git rev-parse HEAD)"
```
Migration is additive and idempotent. Do not rerun fresh installation or overwrite .env.store. No new dependencies or customer data collections.

## Studio
- **مدیریت مشاور هوشمند**: on/off, tone, confirmed sales process notes (700 characters), confirmed fit notes (500 characters), and output token cap (96–350, default 220).
- **دانش و پاسخ‌های مشاور**: add each real FAQ separately; question, exact alternate phrases (one per line), verified short answer, enabled flag. Disabled rows are ignored. Do not put secret keys, customer records, unverified prices or stock in these fields. Exact matches can answer without a model call; only at most two related facts are sent for non-exact questions. No fabricated starter entries.
- Changes normally appear within 30 seconds; last known pause remains in effect if CMS becomes unavailable, and unavailable FAQ records are not served from stale cache.

## Consumption
Name onboarding and button-based size table remain local. Exact greetings, thanks, and unambiguous enabled FAQs use zero OpenAI tokens. Other requests use the original short first message plus the most recent relevant-in-order window (up to 12 messages total and 4500 characters), so older details can be lost. There is no permanent customer memory. Model answers are normally one to three sentences; max output tokens 220 by default (formerly 500). These are bounds, not a measured cost saving. Existing daily paid-call quota remains process-local.
```sh
docker logs --since 24h darmawear-store-web 2>&1 | grep DARMA_ASSISTANT_USAGE
```
Log records contain source and provider-reported token counts, not customer text. They are operational container logs, not a permanent accounting dashboard. Model responses still use store:false, which does not by itself guarantee zero provider retention.

The assistant must speak naturally, disclose its digital/AI nature truthfully if asked, and must not impersonate a human employee. No live stock, pricing, checkout, payment or order permissions are included. Verified catalog retrieval and a proper sales workflow are future work.
