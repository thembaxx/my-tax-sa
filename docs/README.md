# My Tax SA research notes

## How to explain R100 accurately

The [2026 Budget Highlights, consolidated expenditure by function](https://www.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf) provides a reproducible example. This is the original 2026/27 budget estimate. Treasury subsequently published [revised fiscal figures](https://www.treasury.gov.za/PressReleases/2026110501%20Media%20Statement-%20Revisions%20to%20Official%20GDP%20Improve%20Key%20Fiscal%20Metrics.pdf). Keep original and revised versions separate.

For each R100 of planned consolidated expenditure, multiply a function's estimate by 100 and divide by R2,669.7 billion.

| Function | R billion | Share of R100 |
| --- | ---: | ---: |
| Learning and culture | 527.2 | R19.75 |
| Social development | 446.6 | R16.73 |
| Debt-service costs | 432.4 | R16.20 |
| Health | 310.4 | R11.63 |
| Community development | 294.3 | R11.02 |
| Economic development | 283.9 | R10.63 |
| Peace and security | 274.6 | R10.29 |
| General public services | 84.4 | R3.16 |
| Payments for financial assets | 10.8 | R0.40 |
| Contingency reserve | 5.0 | R0.19 |

The source rounds to R0.1 billion. The components sum to R2,669.6 billion. Keep the published denominator and disclose rounding. Exclude the allocated expenditure subtotal when summing the rows.

The same table set projects R2,345.4 billion in revenue and a R324.3 billion deficit. A person's estimated contribution split in those proportions illustrates spending priorities. No individual payment can be traced from this table. A plain-language heading could read “How government plans to spend R100”. Show “Original budget · 2026/27” next to the amount. A later actual expenditure view needs its own complete denominator.

## Interaction evidence and proposed tests

- [Apple's tab bar guidance](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md) describes preserving each section's navigation state. Open a project, switch to the calculator, then return. The same project, filters and scroll position should remain. Keep year selection and sharing as actions inside a section.
- [W3C on dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) calls for single-pointer alternatives. Every region selected by rotating or dragging a map should also be reachable from a searchable list. Every segment should have a labelled amount accessible by tap and keyboard.
- [W3C on interaction animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) recommends allowing nonessential animation to be disabled. Test with reduced motion, WebGL disabled and enlarged text. A chart should still answer the same question when shown as a ranked list.
- Proposed comprehension check for children, first-time taxpayers and older adults. After a short visit, ask “Has this money already been spent?”, “Which area does this figure cover?” and “Where did the number come from?” Record mistakes by task, then revise the labels before adding detail.

## Source checks

- [Spending and places](spending.md) covers national and provincial files, annual municipal queries and boundary limitations.
- [Revenue and payroll](revenue.md) covers tax types, provincial assessments and a worked employee and employer example.
- [Projects and procurement](projects.md) covers reported milestones, archive testing, conflicts and attribution.
- [Framework migration assessment](framework-migration.md) compares the current Vite PWA with TanStack Router/Start and Next.js. It recommends no migration now and an incremental TanStack path if indexable public pages become a committed near-term deliverable.
