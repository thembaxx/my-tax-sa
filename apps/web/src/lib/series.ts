import { release, years } from "../data";

export type ComparisonRow = { name: string; plan: number; actual: number };
export type SeriesPoint = { label: string; value: number; note?: string };

export const COMPARISON = (release.national.comparison as ComparisonRow[]).filter(
  (row) => row.name !== "All spending",
);
export const ALL_SPENDING = (release.national.comparison as ComparisonRow[])[0];

export const MULTI_YEAR_SPEND: SeriesPoint[] = release.national.budget.totals.map(
  (value, index) => ({
    label: years[index].split(" ")[0],
    value,
    note: "National spending plan · R billion",
  }),
);

export const TAX_HISTORY: SeriesPoint[] = release.national.tax.history.map((row) => ({
  label: row.year,
  value: row.total,
  note: "Tax collected · R million",
}));

export const MONTHLY_AWARDS: SeriesPoint[] = Object.entries(
  (release.national.contracts as { month: string; amount: number }[]).reduce<
    Record<string, number>
  >((acc, contract) => {
    acc[contract.month] = (acc[contract.month] ?? 0) + Number(contract.amount || 0);
    return acc;
  }, {}),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([month, value]) => ({
    label: month,
    value,
    note: "Contract awards in snapshot · rand",
  }));
