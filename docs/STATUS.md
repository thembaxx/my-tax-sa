# My Tax SA · National report imports

## Implemented

- Typography uses locally bundled Geist Variable for UI and tabular lining figures, Geist Serif for editorial display headings and hero figures, and Geist Mono only for tiny metadata and indices; Inter, Manrope and Figtree dependencies were removed. Leading figures stay bright while fractions, units and trailing digit groups dim in secondary text instead of rendering all numbers in monospace. The landing, story, Revenue Fan, Harmonic Pulse, Capsule columns, category card, Places landscapes, Collected total and My Tax take-home/repack cards share updated spacing, radii, glow and accent tokens. Ink-first, mobile-first editorial landing with an Geist Serif "Where does your R100 go?" headline (upright R100 accent), pill kicker, hero facts strip, numbered explore cards, rule-separated sources footer, static dot grid and a lazy-loaded, demand-rendered React Three Fiber R100 Split Field: 100 beveled squircle tiles in one instanced mesh, pointer/touch scrubbing that lifts the active category and dims the rest to 20%, category-colored stage halo, keyboard category stepping and a Geist/Geist Serif rand readout with dimmed fraction. Reduced-motion, WebGL-off and `?2d` sessions render a 2D tile field with the same data and controls. Scroll-linked Motion story with progress bar, active-stage rail and three sticky stages: hero parallax, Capsule-Sleeve budget-versus-spend panel, Harmonic Pulse timeline, and a third interactive Revenue Fan stage; reduced motion shows a static story covering all three stages. See [the capsule interface pass](#capsule-interface-pass) for the current chart and control styling. Ink and Paper themes with safe-area spacing, a translucent native-style top bar (40 px circular back and Settings buttons, centered budget-year or National context dropdown) and an icon-only floating four-item bottom dock with Phosphor regular/fill icons, aria-labels and a shared layoutId raised indicator.
- Settings lives in a grouped bottom sheet: Preferences (Appearance System / Ink Dark / Paper Light, Default Fiscal Year, Number Format Compact / Exact persisted as non-PII local preferences), Data & Sources (Coverage & Freshness, vulekamali, eTenders OCDS (ocds-9t57fa), Stats SA, Offline Cache check) and Privacy & About (Local-Only Tax Calculator with Zero PII switch, About My Tax SA, App Version 2026.27, feedback). Shared controls use Radix-backed shadcn-style Select, Tabs, Switch, Slider, Popover, Dialog, Sheet and Drawer primitives with squircle/hairline tokens and fixed 44 px primary/secondary, 40 px icon and 40 px chip heights.
- Ask My Tax SA is available on app routes as a single-line translucent composer above the dock. Submitting or tapping + opens a bottom drawer with suggestion chips, deterministic on-device answers drawn only from reviewed app data, streamed text with a reduced-motion fallback and provenance links. Questions stay in component memory: they are not sent over the network or written to URLs, logs, cookies or storage.
- Dark Ink contrast uses #000000 canvas, #141416 surfaces, #f3efe6 primary text and #a1a1aa secondary text (never dark icons on dark surfaces); Paper uses #eeebe4 / #f6f4ef with #0d0d0d and #66625b. Low-opacity muted text was removed in favour of AA secondary tokens.
- National plans and estimates for 2025/26–2028/29, original 2026/27 by default. Selected programme values in the [2026 Budget Review](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=73), tables 5.4 and 5.6. These are estimates, not audited national actuals. The R100 table uses the published rounded Budget Highlights. The [F01 check](#f01-financial-asset-payments) reconciles the 2026/27 financial assets line.
- Nine provincial equitable share transfers from [table 6.2](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=88), distinct from provincial assessed personal tax. National tax collections cover 2025/26. SARS cash collections and assessments have separate denominators.
- [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM1/) ZAF-ADM1-76434192. Mainland SVG simplified, rounded and projected for this app, Northern Cape spelling corrected. OCHA ROSEA and South African Municipal Demarcation Board, 2020, [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). No endorsement implied.
- 246 National Treasury audited municipal totals for July 2023 to June 2024. Selected 2023/24 line items and matching expenditure records for years ending 2023 and 2025 carry their own query URLs. No missing values imputed. The set is anchored to the 2024 authorities. Town aliases are examples, not a complete settlement index.
- Two historical school reports in the [Western Cape infrastructure annual report](https://www.westerncape.gov.za/sites/default/files/2025-10/doi-final-ar2c-2024-25-30092025.pdf#page=9) and a [November 2025 Giyani update](https://www.gov.za/news/media-statements/deputy-minister-seiso-mohai-conclusion-oversight-monitoring-visit-limpopo-13). These are selected dated observations. The school PDF returned HTTP 404 on recheck. These entries retain the dated observation. No contract linkage is inferred.
- Regular salary estimates for the 2027 tax year. Assumes constant pay, full UIF coverage, payroll pension contributions, full monthly medical credits where applicable and gross leviable remuneration in employer mode. Not a filing tool. No bonus modelling, additional medical expense credits, employer fringe benefits, multiple jobs or self-employment.
- Account-free public UI with no third-party tracking. My Tax estimates PAYE and UIF entirely on-device from versioned 2026/27 SARS brackets and rebates, and never puts salary input in URLs, logs, storage or network requests. The PWA service worker precaches the shell and dataset for offline reload.
- Fastify serves approved municipal releases from PostgreSQL. Startup and weekly checks cover nine Treasury queries. The first live check matched all 246 baseline authorities. Local approval remains manual. Three additional jobs refresh national plan amounts, collections and provincial assessments, and the 14 projects in the 2026 Budget Review Table D.8. See [coverage](reports.md). Payroll, transfers, programme details and local historical reports remain curated. The app saves complete reviewed updates for offline access.
- Spending compares the R100 category scrubber with Capsule-Sleeve columns: a translucent budget sleeve and a luminous actual capsule that breaks past the sleeve lip and turns amber when spending exceeds plan. Places is a horizontal 3D-tilted province carousel of squircle cards with layered landmark illustrations, swipe/pointer support, province-to-municipality drill-down, Full/Partial/Baseline only coverage badges and vulekamali/eTenders OCDS links; on scroll the active card morphs into a sticky compact rail. Collected shows the SARS 2025/26 receipts total as a serif figure, an interactive Revenue Fan chart (selectable tax heads, glowing stems/heads, editorial share summary and dimmed decimals) and the Harmonic Pulse history. My Tax pairs the private on-device PAYE/UIF estimate with a Tactile Repack whose sliders reallocate 100 R1 tiles between income tax, VAT and fuel or other levies as they drag, with no submit step.
- Server-side Zod contracts in apps/workers/schemas.mjs validate strict vulekamali datasets, dedupe eTenders OCDS releases by ocid under ocds-9t57fa, normalize empty arrays and " - " placeholders with source links, and validate Stats SA observations. Workers only fetch HTTPS; the browser never calls government portals at request time. Current UI figures remain seeded from the existing audited finance and municipal releases until live imports are reviewed.

## Verification and next work

Automated checks cover payroll examples and thresholds, rounded budget totals, collections and residence cross-checks, strict schemas, API responses and the local admin gate. The latest preview verification passed 27 unit/integration tests, production build (36 PWA precache entries, 1954.08 KiB; index 662,994 B, lazy R100Split chunk, CSS 84,922 B), API checks, Chromium and WebKit journey runs, tests/collections-browser.mjs at 320, 390 and 1280 px, and 14 e2e tests across 6 files covering Ink/Paper theme through Settings Appearance, R100 scrub/tile totals, capsule overspend state and dock clearance, province carousel to sticky rail with coverage badges, private My Tax slider recalculation with zero PII requests, icon-only dock fill state, equal control heights, top-bar year/province dropdowns, Settings groups/preferences, mobile chat geometry and local-only responses with provenance, reduced-motion/WebGL fallback, Geist/Geist Serif typography with interactive revenue fan and the three-stage scroll story, and dark-theme WCAG AA contrast sample checks. Phone (390×844) and desktop (1440×900) layouts were inspected in both themes with no horizontal overflow or console errors; automated scroll-width checks confirm 390 px phone routes have no horizontal overflow and the document-level overflow found during development was fixed (the split scrubber row stays inside its scroll container). Emulation only: Chromium and WebKit on Windows are not physical device tests. The WebKit journey used the installed WebKit executable because the current Playwright package pointed at a missing revision. Legacy layout/evidence/interaction scripts target removed Explore views and were not rerun. The audit follow-up below passed 29 unit tests, production build, API checks, Chromium and WebKit journeys, 19 e2e tests across 7 files, all seven browser scripts, zero axe-core violations on landing and all four routes in both themes, and zero text under 12 px on every route at 320 px; see [Design and UX audit follow-up](#design-and-ux-audit-follow-up).

The Docker engine was unavailable during this build. Embedded PostgreSQL was tested locally. External PostgreSQL, container startup and a week of continuous scheduling still need operational verification.

Before public release, verify all tax rules and dataset licences independently, reconcile discrepant budget lines, validate official updates and conduct device, accessibility, security, privacy, pronunciation and user testing. No public deployment, domain purchase or publication has occurred.

## Roadmap

1. Extend automated source adapters and add reconciled actuals, comparison periods, change review and protected publication with rollback and backups.
2. Expand local profiles, project history, procurement and audit coverage. Verify project-to-contract identity and coverage before supplier views.
3. Add IndexedDB region packs, explicit offline readiness and storage recovery, full accessibility review, translated strings, charts, simulation and research exports.
4. Expand the living component playground, tabs and deep links, map detail, local guidance, local-language voices and shared-device controls. Native distribution and optional advanced generation remain later work.

## Budget vs actual, contracts and following

- Spending and Explore lead to #comparison and #contracts. The 2024/25 view uses the original and outcome columns of Statistical Annexure Table 8 from the 2024 and 2026 reviews. The ten functions and total use R million. This comparison is separate from the current R100 classification.
- June and July 2026 eTenders exports yielded 14 distinct contract records within those release months. All linked award amounts differ from the contract fields. No verified payment or project linkage. This is limited coverage.
- #projects and #saved share local follows for 14 projects and flag differences against the estimate and stage at follow time. Seven timelines include a curated May 2025 observation. No push notifications or live construction data.
- Both additional imports matched the local database seed against live source downloads. See [coverage](reports.md) and run node tests/evidence.mjs against the preview for the interaction checks.

## Capsule interface pass

- Solid capsules replace the glossy columns. Plan vs outcome has a zero-based axis, a plan line, amounts inside the tall columns and a paired-figure bar. Overspending is amber.
- RankedBars draws the R100 (Bars view on phones) and assessed tax by province. Widths are true proportions, so tiny shares stay thin.
- The collections trend shows one large change figure, round gridlines and a shaded range whose level lines meet their columns. The peak badge was removed.
- Selected chips, switches, years, tabs and columns share one sliding highlight. Views enter in dock order. Sheets close by dragging the header. All of this respects reduced motion.
- Landing tiles land once, diagonally, then the chosen colour grows while the others step back.
- Glass blur now works in Chrome and Firefox. The minifier had kept only the prefixed property. Write the unprefixed `backdrop-filter` alone.
- Taps on the tilted revenue fan no longer get lost on its wrapper.
- node tests/charts-browser.mjs measures drawn bars, columns and level lines against their labels at 320, 390 and 1280 px.

## Design and UX audit follow-up

- Ask: Cape Town and Durban resolve to their metros; unknown entities are refused instead of matched loosely; two-part questions answer each part; a monthly-pay question gets a labelled illustration; health in Gauteng gives the provincial snapshot; Afrikaans keywords (hoeveel, gesondheid, onderwys) route to the same topics. Answers link to the cited view. tests/ask.e2e.ts covers these cases.
- My Tax clamps the medical-aid members field to 15 with a visible note. A screen-reader prefix was moved out of the definition list, and the salary answer scrolls into view.
- Paper theme uses darker secondary text and contrast-checked chips, year pills, segmented options and field errors. axe-core 4.14.1 reports no violations on landing, Spending, Places, Collected and My Tax in Ink and Paper (down from 48 contrast, 30 contrast and 48 label-in-name nodes).
- Accessible names include visible text (chips, revenue fan, province deck, brand). Every route has one h1, its own document title, focus moved to the heading and polite live regions. The chat composer sits inside its landmark, and inputs, selects and the chat field share visible focus rings.
- 200% text: the brand hides when the bar is short, the fan centre scales in rem and year pills scroll. Body copy has a 12 px floor, 4 px spacing tokens and 44 px story-rail buttons; the slider handle keeps a 44 px tall hit area. Chips use a roving tabindex; html reserves 200 px bottom scroll padding.
- First paint renders the 2D field and defers the React Three Fiber chunk to idle/intersection, skipping it for saveData or low memory; the two above-fold Latin fonts are preloaded.
- Browser Back closes open sheets. Tab views stay mounted so year, layer and scroll state survive switches. Places has municipality search. Theme defaults to System. The manifest has id, scope, start_url, description, a maskable icon and four shortcuts.
- Wide screens (1100 px and up) place the Ask pill and dock in the right margin instead of over the charts. The top bar's full-width blur is replaced by a gradient fade so scrolling repaints less.
- Upgrades: Ask answers link to the cited view; the story rail dots are 44 px buttons; eyebrow labels are quieter on cards. Chart-tap navigation from comparison capsules to R100 layers and a pinned fan slice were not added: the 2024/25 function names and the R100 categories are different classifications, so a name mapping would guess.

## Cross-app motion and charts

Spending and My Tax share a rotatable stack. Thickness represents budget share. Drag to rotate, separate layers for inspection or use the labelled controls. The personal view applies the same proportions to estimated PAYE as an illustration. Reduced motion or unavailable WebGL gives a flat view. Places uses illustrative scenery, with assessed tax amounts labelled separately. Collected uses a selectable fan. Project histories show dated observations without inferring progress between reports.

## F01 financial asset payments

National Treasury, South Africa, 25 February 2026 budget. Checked by Codex on 2027-01-02 against the rendered PDF pages and the PDF.js text layer. Both publications cover consolidated government spending. These are estimates.

| Document | Payments for financial assets | 2025/26 revised | 2026/27 plan | 2027/28 | 2028/29 |
| --- | --- | ---: | ---: | ---: | ---: |
| [2026/27 Highlights](https://archive.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf#page=1), p. 1, expenditure by function | R billion | 21.6 | 10.8 | 9.2 | 11.5 |
| [2026 Budget Review](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=73), table 5.4, p. 48 (PDF 73), cross-checked with table 5.3, p. 47 (PDF 72) | R million | 21,576 | 10,779 | 9,171 | 11,462 |

Flattening table 5.4 can put 10,779 before 21,576. Column positions on both rendered Review pages and local PDF.js extraction agree. R10,779 million is R10.779 billion, rounded to R10.8 billion at Highlights precision. The R100 illustration remains R0.40 using the published R2,669.7 billion total. No adjustment to the reserve or other categories. The independent reference row in tests/national.test.ts checks the fallback and bundled snapshot.

SHA-256 on retrieval

- Highlights 79D6CE446CED3EDAFA8010E93E873EFE67037F79B954704FD467493DCB0AB2F8
- Review 3EAFDCFC79F386B5E01E46F54BB239037465393F1AB09948391FE4149DDF06B3

## F02 release inventory

[Displayed metrics](METRICS.md) and [source checks](sources.json) cover the bundled public app, including manually entered facts and derived views. The release matched the local API at review. This is a point-in-time inventory. Runtime data still comes from the bundled snapshots. National job versions and nine local query results have regression checks. Detail digests cover normalized values. The local and province answers now use audited spending and assessed rand amounts. Local details distinguish spending history, selected costs, revenue and national contracts. The shared tile map skips zero shares. F03 replaced minimum whole tiles with fractional colours.

## F03 · R100 verification

Rechecked the ten expenditure rows for every column of [2026 Budget Highlights, p. 1](https://archive.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf#page=1). Source receipt in [sources.json](sources.json), key budget. Codex engineering check on 2027-01-02. The published allocated expenditure subtotal is excluded to avoid double counting.

| Period | Sum of rounded components, R billion | Published total, R billion |
| --- | ---: | ---: |
| 2025/26 revised | 2,578.9 | 2,578.9 |
| 2026/27 original | 2,669.6 | 2,669.7 |
| 2027/28 forecast | 2,768.2 | 2,768.1 |
| 2028/29 forecast | 2,893.4 | 2,893.4 |

Display amounts use the published denominator. Only the tile geometry uses the component sum so the grid fills exactly, with no balancing entry. The 2025/26 dash means zero reserve. For 2026/27 the R5 billion reserve displays as R0.19 and shares the final tile. The colour key is an editorial choice. See tests/r100.test.ts for the independent source-order fixture, colours, zero and cent rounding cases.

## F04 | 2024/25 comparison

Spending and the landing story share one comparison. Use the line for the original plan, colour for spending and the readout for small differences. Arrow keys, Home and End move between categories. Both editions use the same ten purposes, with different lists of public bodies and some Treasury estimates. See [reconciliation](reports.md) and tests/comparison.test.ts. Run node tests/comparison-browser.mjs against the production preview.

## F05 | Budget editions

The local candidate was checked on 2 January 2027. Tap the year above Spending for scope, dates and source links. Select a year in Explore details to update the stack. The guide works offline. External reports require a connection. Ask distinguishes plan questions from requests for actuals or adjustments. See the [edition check](reports.md) for newer measures, limitations and the mandatory repeat at public freeze. No financial snapshot changed.

## F06 | Collections and residence

Collected supports five April–March years. Its fan uses the selected year's totals. The trend shows change across the selected endpoints before inflation adjustment. The independent province ranking shows assessed personal tax by residence for the year ended February 2025. See [verification notes](reports.md) and tests/collections-browser.mjs. The fan uses SVG with perspective and depth shading. The source data is unchanged.

## BR03 | ourRand

The owner selected [ourRand](brand-guidelines.md) from the BR02 comparison. The four-leaf tile and serif wordmark replace the BR01 preview. The header adapts to available space and text size, showing the full wordmark or just the tile. BR04 applies the palette to headings, controls and active navigation, and keeps inactive icons legible on hover. Paper uses Forest text and a Mint R100 oval. Ink uses Mint lettering. The title, Settings, About, Ask, footer, PWA manifest and install icons reflect the selection. Category colours, routes, saved preferences and finance rules are unchanged. Clearance remains open.
