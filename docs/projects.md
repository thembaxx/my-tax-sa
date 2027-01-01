# Tracking public works and procurement in South Africa

Use the responsible department's dated report for physical progress. Show procurement events separately. A tender invitation, an award, a signed contract, a payment and the completion of construction are different events. A resident's contribution to a specific contract cannot be traced from these sources.

## Project evidence

The [vulekamali infrastructure guide](https://vulekamali.gov.za/learning-resources/guides/infrastructure-projects/) distinguishes major national projects and public-private partnerships from provincial departmental reporting through Treasury's Infrastructure Reporting Model. The [provincial search](https://vulekamali.gov.za/provincial-infrastructure/) offers the latest available snapshot per project through its CSV export. Individual project downloads include quarterly history. Check the actual reporting period on each observation before describing its freshness.

- Keep the department, province, original project reference, reporting period and source link. Project numbers are department-specific and nonstandard. Review collisions, department reorganisations and missing references before merging records.
- Retain original stage ranges and distinguish practical completion from final completion. Show planned dates as estimates. A passed estimate alone cannot establish delay or completion. Capture the latest reported expenditure separately from total estimated cost. Never sum successive cumulative snapshots.
- For example, the indexed [national and PPP directory](https://vulekamali.gov.za/infrastructure-projects/) listed Giyani water services phase 2 under Water and Sanitation with a rounded R2.8 billion budget and a construction band of 26% to 50%. The directory extract lacked a reporting date. Treat this as a historical example for testing display logic. Verify the dated departmental report before publishing a status or reusing the figures in the app.
- [Treasury's terms](https://vulekamali.gov.za/terms-and-conditions) require credit to National Treasury with the publication date and an explanation of transformations. Protect personal information and avoid implying endorsement. For contributed datasets, also check each contributor's licence and record contributor, publication date, download location and access date.

## Procurement evidence

The [National Treasury transparency portal](https://data.etenders.gov.za/home/index) advertises data from May 2021 under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Treasury, link the source and licence, and describe changes. The [publication policy](https://data.etenders.gov.za/Home/LearnMore) explains partial reporting, especially for municipalities and state-owned entities. Missing records mean coverage is unknown. Verify archive availability month by month.

1. Backfill with [monthly release archives](https://data.etenders.gov.za/Home/ReleasesFiles), preferably JSON to preserve nested records. Keep source URL, month, retrieval time, original data and import outcome. Reprocess overlapping windows safely.
2. The [OpenAPI specification](https://ocds-api.etenders.gov.za/swagger/v1/swagger.json) lists GET /api/OCDSReleases with PageNumber, PageSize, dateFrom and dateTo, plus GET /api/OCDSReleases/release/{ocid}. The [Swagger page](https://ocds-api.etenders.gov.za/index.html) documents both. In checks from this workspace, the specification loaded and an undated call returned HTTP 400 requiring both dates. The documented January to March 2024 example and five-day windows beginning 1 March 2024, 1 May 2025 and 1 March 2026 returned HTTP 500. No successful release payload was verified. Retry with backoff, check the archive and preserve the last successful import with its date if retrieval fails.
3. Group by ocid for one contracting process. Deduplicate repeated copies by (ocid, release.id), preserving conflicts for review. Distinct releases under one ocid retain the change history. Apply [OCDS merge rules](https://standard.open-contracting.org/latest/en/schema/merging/) to compile the current view. A newest-only row may omit earlier fields. Count distinct award IDs or contract IDs within each compiled process, allowing for multiple awards, cancellations and amendments. Never add tender, award and contract values together as spending.
4. Link projects to procurement only with documentary evidence such as a tender document naming the department and project reference. Store evidence URL and review date per link. Names, locations and values can suggest matches for review. Allow many contracts per project and multiple projects per contract. Leave unsupported amounts unallocated.

## Bulk download verification

The [archive listing with pagination](https://data.etenders.gov.za/Home/GetFiles?iDisplayStart=0&iDisplayLength=31) returned links to regular JSON, CSV and XLSX. Both tested JSON files contained one object with a capitalised Releases array. PageNumber, TotalPages and TotalRecords were all zero despite nonempty data. Count and validate the array directly.

| Treasury file | Rows | Distinct (ocid, id) | Distinct full records | Keys with conflicting content | Rows with populated awards before deduplication |
| --- | ---: | ---: | ---: | ---: | ---: |
| [June 2026](https://data.etenders.gov.za/Home/DownloadFile/?fileName=01062026.json) | 1,525 | 1,118 | 1,120 | 2 | 16 |
| [July 2026](https://data.etenders.gov.za/Home/DownloadFile/?fileName=01072026.json) | 849 | 690 | 693 | 3 | 42 |

For this check we grouped keys case-insensitively by field name, then compared complete JSON records with sorted object keys and preserved array order. Different content requires inspection and does not by itself indicate a financial discrepancy. Retain both versions. These counts describe the files, not unique awards or an exhaustive month of procurement.

The separate [Procurement Payments Dashboard](https://data.etenders.gov.za/Home/SpendData) describes national and provincial payment data from BAS and CSD. Use as a reference pending verification of a supported export and reliable identifiers for linking payments to contracts.
