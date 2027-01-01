# How to read South African public spending

Use a published consolidated budget by function for an illustrative breakdown of a person's tax. Multiply their tax by each function's share of the same published total. Show the fiscal year, denominator and excluded items. Taxes are pooled. This estimate cannot trace a taxpayer's payments to a service, province or town.

## National and provincial views

Start with [National Treasury's 2026 Budget Review and estimates](https://www.treasury.gov.za/documents/National%20Budget/2026/) for 2026/27 plans. Use the published consolidation boundary. A national grant transferred to a province and spent by its health department can appear in both departments' accounts. Adding those accounts counts the grant twice. Keep municipal accounts separate too. The [Vulekamali catalogue](https://vulekamali.gov.za/datasets/) distinguishes revenue allocations, departmental estimates, adjustments, actuals, consolidated data and infrastructure projects.

I read the headers and first records of the [national 2025 CSV](https://vulekamali.gov.za/datasets/budgeted-and-actual-national-expenditure/resources/Budget_vs_Actual_2025_-_22-05-2025.csv) and [provincial 2025 CSV](https://vulekamali.gov.za/datasets/budgeted-and-actual-provincial-expenditure/resources/2025_Budget_vs_Actual_final.csv). Both use UTF-8 with BOM and semicolons. The provincial file includes an Eastern Cape Community Safety advertising line with Value 500000, FinancialYear 2025, Main appropriation and Total. This is a plan. Check units, year convention and available phases against the release before publishing. A dataset title containing “actual” cannot establish the status of a row.

Filter by Government, FinancialYear, BudgetPhase and AmountKind before grouping by department, programme or function. Compare like periods. National and provincial years run April–March. Track coverage across the nine provincial governments separately. Check [national](https://vulekamali.gov.za/datasets/budgeted-and-actual-national-expenditure) and [provincial](https://vulekamali.gov.za/datasets/budgeted-and-actual-provincial-expenditure) releases independently. Confirm redistribution terms per resource before bundling files offline.

Full CSV scans confirmed 18,757 national Main appropriation rows for 2025 and 13,805 national Audit Outcome rows for 2023. The national 2025 release has no Audit Outcome rows for 2024 or 2025. All nine provinces have Audit Outcome records for 2022. These are source year labels.

## Municipal view

[Treasury's catalogue](https://municipaldata.treasury.gov.za/) spans 2008/09–2026/27 across datasets, including disestablished municipalities. Its 292 historical entries cannot serve as a current municipality list. Use the [API catalogue](https://municipaldata.treasury.gov.za/api/cubes) and [schema and verification notes](https://municipaldata.treasury.gov.za/docs). Income and expenditure switches from incexp through 2018/19 to incexp_v2 from 2019/20.

The [tested Cape Town query](https://municipaldata.treasury.gov.za/api/cubes/incexp_v2/aggregate?drilldown=demarcation.code%7Cdemarcation.label%7Citem.code%7Citem.label&cut=financial_year_end.year:2024%7Camount_type.code:AUDA%7Cfinancial_period.period:2024%7Cdemarcation.code:%22CPT%22%7Citem.code:%224400%22&aggregates=amount.sum) returned one cell for CPT, item 4400, Total Expenditure, **R58,313,923,784**. AUDA selects audited actuals for July 2023–June 2024. Both year and annual period are 2024. Keep the quoted string codes. Never add this subtotal to its components, mix monthly and annual figures, or add the capital acquisition schedule to it. Show the audit opinion separately and flag missing or provisional figures.

Use a town as a search term for a dated municipality boundary. Let users disambiguate by province and municipality. A local municipality and its district may cover the same place. Display each authority separately. Only show town spending when an individual project or report identifies that location and its attributable amount. Never divide a municipal total among towns without evidence.

[Municipal reuse terms](https://municipaldata.treasury.gov.za/terms) allow commercial and non-commercial reuse. Credit National Treasury and the publication date, protect personal information, avoid distortion or implied endorsement and obtain written consent before using logos. Save the retrieval date separately, preserve the exact query and label cached data with its vintage. Check amendments against Treasury reports before refreshing public figures.
