# My Tax SA · National report imports

## Implemented

- Independent landing screen, real Three.js stack with proportional slabs, rotation, separation, selection, text alternative, light and dark modes. Four navigation destinations, detail sheets, bookmark storage, source panels and sharing by URL.
- National plans and estimates for 2025/26–2028/29, original 2026/27 by default. Selected programme values in the [2026 Budget Review](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=73), tables 5.4 and 5.6. These are estimates, not audited national actuals. The R100 table uses the published rounded Budget Highlights. In particular the 2026/27 financial assets line differs in the archived review text extraction. Keep these presentations separate until reconciled.
- Nine provincial equitable share transfers from [table 6.2](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=88), distinct from provincial assessed personal tax. National tax collections cover 2025/26. SARS cash collections and assessments have separate denominators.
- [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM1/) ZAF-ADM1-76434192. Mainland SVG simplified, rounded and projected for this app, Northern Cape spelling corrected. OCHA ROSEA and South African Municipal Demarcation Board, 2020, [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). No endorsement implied.
- 246 National Treasury audited municipal totals for July 2023 to June 2024. Selected 2023/24 line items and matching expenditure records for years ending 2023 and 2025 carry their own query URLs. No missing values imputed. The set is anchored to the 2024 authorities. Town aliases are examples, not a complete settlement index.
- Two historical school reports in the [Western Cape infrastructure annual report](https://www.westerncape.gov.za/sites/default/files/2025-10/doi-final-ar2c-2024-25-30092025.pdf#page=9) and a [November 2025 Giyani update](https://www.gov.za/news/media-statements/deputy-minister-seiso-mohai-conclusion-oversight-monitoring-visit-limpopo-13). These are selected dated observations. The school PDF returned HTTP 404 on recheck. These entries retain the dated observation. No contract linkage is inferred.
- Regular salary estimates for the 2027 tax year. Assumes constant pay, full UIF coverage, payroll pension contributions, full monthly medical credits where applicable and gross leviable remuneration in employer mode. Not a filing tool. No bonus modelling, additional medical expense credits, employer fringe benefits, multiple jobs or self-employment.
- In-session guided chat with source links, optional on-device MiniLM matching and Emma voice synthesis, system voices, downloadable municipal JSON and core offline cache. No general-purpose generative chatbot.
- Fastify serves approved municipal releases from PostgreSQL. Startup and weekly checks cover nine Treasury queries. The first live check matched all 246 baseline authorities. Local approval remains manual. Three additional jobs refresh national plan amounts, collections and provincial assessments, and the 14 projects in the 2026 Budget Review Table D.8. See [coverage](reports.md). Payroll, transfers, programme details and local historical reports remain curated. The app saves complete reviewed updates for offline access.
- The landing page uses a rotatable spending ring. Spending keeps the personal stack. Places uses layered SVG province relief, selectable outlines and search. Tax collected pairs the ring with a ranked personal income tax chart.

## Verification and next work

Automated checks cover payroll examples and thresholds, rounded budget totals, API responses and the local admin gate. Browser checks cover navigation, chat, calculator, municipal lookup, offline reload and salary reset. Chromium and WebKit on Windows are not physical device tests. The optional AI download smoke test covers Chromium only. See tests and the root README for reproduction.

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
