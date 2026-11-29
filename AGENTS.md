# DARMA: binding instructions for coding agents

## Storefront UI requires an explicit request from Ali

Start storefront work from the latest `design/atelier-storefront` branch. Its implemented desktop and mobile appearance is the baseline. The older mockups and Mocha Elegance specifications are historical wherever they differ from this branch.

Keep the existing customer-facing appearance throughout functional work, including changes to the CMS, integrations, checkout, SEO and performance. This covers styling, fonts, images, navigation, section order, visible copy, layout and responsive behavior, including changes made indirectly through shared components or data defaults. Continue to support the owner's content edits in Darma Studio.

Only change the appearance when Ali explicitly requests the specific visual change. Limit the edit to the requested element. If you discover a visual defect, report it and wait for his instruction before changing it. A general request to continue or fix functionality does not authorize a redesign. This rule applies to new chats and branches derived from this branch.

READ BEFORE EDITING:
- design/APPROVED_VISUAL_SPEC.md (user-approved composition; do not redesign)
- seo/SEO_GEO_CONSTITUTION.md (non-negotiable SEO + AI crawlability)
- seo/seo-governance-policy.json (machine-readable standards)
- .github/PROJECT_RULES.md (owner constraints)

Run and pass:
npm run seo:static
npm run typecheck
npm run build
npm run seo:smoke

Preserve genuine product truth. Every newly added page must meet the SEO checklist, mobile accessibility and content uniqueness standards. Do not fabricate prices, ratings, offers or claims. Production must not be indexed until real content, purchase and legal checks are complete.

A GitHub branch RULESET must additionally require this CI check, pull requests, code owner review and restrict direct/force push. CODEOWNERS and the workflow alone do not block direct commits.

Required additional QA: npm run theme:audit && npm run theme:responsive (Chromium). Avoid announcing cart/checkout/payments as live.
