# National report imports

The weekly API scheduler checks each source separately. A failed download or invalid table leaves the last approval in use. Failed checks become due after an hour. A single running API instance owns scheduling. This is a fixed-edition workflow. A new fiscal year, table layout or report URL requires an adapter and baseline review.

| Job | Published reference | Normalised data |
| --- | --- | --- |
| budget | [Treasury Budget Highlights 2026](https://www.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf#page=1) | Ten functions and totals in R billion for four columns, from 2025/26 revised through 2028/29. Totals allow up to R0.2 billion difference from the sum of rounded categories. The contingency dash in the first column is zero. |
| tax | [SARS table 1.5](https://www.sars.gov.za/wp-content/uploads/Docs/TaxStats/2026TaxStats/2026-Tax-Statistics-Main-document.pdf#page=32) and [table 2.10](https://www.sars.gov.za/wp-content/uploads/Docs/TaxStats/2026TaxStats/2026-Tax-Statistics-Main-document.pdf#page=80) | Selected nominal collection years from 2009/10 to 2025/26 in R million. Other taxes are the residual after individuals, companies and VAT. The second table supplies 2025 assessed liability by residence. Its total is independent of the selected collection year. |
| projects | [Treasury Budget Review, table D.8](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=196) | Fourteen named projects, stage and whole-project cost estimates converted to R million. Rows are grouped by page coordinates. The stages describe the February 2026 report. No live completion or spending inference. |

Use [report status](http://localhost:4410/health) for the latest attempt. The app receives approved data and check metadata at /api/v1/release and saves them together. /api/v1/reports is the national subset. The bundled copy in packages/finance/national.json was extracted from the PDFs and checked against the existing figures. Keep the same order for budget functions, provinces and tax categories when reviewing an update. Source names map to contextual groupings in Reports.tsx. These are editorial navigation aids and require review if names change. Programme suballocations, provincial equitable shares, payroll rules and local news items remain separately curated.

## Review

Stop the local API before opening embedded storage from the CLI. Run `pnpm run import budget`, `pnpm run import tax`, `pnpm run import projects` or `pnpm run import municipal` to force one check. With no argument all six jobs run sequentially. The server stores source page numbers, timestamps, file digests and outcomes in report_runs. The version digest covers the normalised source-specific data. Identical figures do not produce duplicate versions.

For a review result, use `pnpm run import inspect ID` and compare to the approved version and cited pages. Review period labels, units, project names, locations and classifications. After independent review use `pnpm run import approve ID`. Only the latest successfully checked candidate for that report can be approved. Restart the API for embedded storage. No public approval endpoint exists.

Run `pnpm test` for parsing, failure and approval checks. Run `node tests/reports.mjs` against a production preview and API to verify pointer dragging, emulated touch, scrolling, period changes, project filters and offline reload.
## Comparison and procurement

Run pnpm run import comparison or pnpm run import contracts with exclusive access to embedded storage or the configured PostgreSQL database. Existing review and approval commands apply. Each job hashes the ordered file digests together. Weekly comparison checks and daily procurement checks re-read fixed publications. New periods require a reviewed adapter and baseline change.

- [Original 2024/25 plan](https://archive.treasury.gov.za/documents/national%20budget/2024/review/FullBR.pdf#page=266) and [2024/25 outcome](https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf#page=259). Table 8 reconciles within R0.55 million rounding tolerance, including R5,000 million contingency in the plan. Scope includes public entities and social security funds. Estimates and entity coverage can change between publications.
- [National Treasury eTenders](https://data.etenders.gov.za/Home/ReleasesFiles) files 01062026.json and 01072026.json, filtered by release month, deduplicated by OCID and contract ID, latest dated record wins. Reject conflicting same-date versions and missing previous contracts. Only display linked supplier names from an award ID in the same release. No inferred decimal corrections. Suppress zero and nominal values up to R1. Archive counts are sanity floors, not evidence of complete reporting. [Publication policy](https://data.etenders.gov.za/Home/LearnMore).
- [May 2025 Table D.6](https://archive.treasury.gov.za/documents/national%20budget/2025May/review/FullBR.pdf#page=200) matches seven Table D.8 projects by name and description. Keep differently scoped rail and water proposals separate.

