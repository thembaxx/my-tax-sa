import national from "../../../packages/finance/national.json";
import {
  budget,
  categories as financeCategories,
  provinces,
  revenue,
  years,
} from "../../../packages/finance";
import municipal from "./municipal.json";
import detail from "./detail.json";

export const DATA_COLORS = [
  "#FFEE66",
  "#FFAD87",
  "#FF5A2C",
  "#FF5CA8",
  "#A78BFA",
  "#2E7BFF",
  "#5CE1FF",
  "#7DFFB3",
  "#F59E0B",
  "#FFEE66",
] as const;

export const CATEGORY_DETAILS = financeCategories.map(([, , detailText]) => detailText);
export const CATEGORY_COLORS = financeCategories.map((_, i) => DATA_COLORS[i % DATA_COLORS.length]);

export function budgetRows(yearIndex: number) {
  return budget(yearIndex, national.budget).map((row, i) => ({
    ...row,
    color: CATEGORY_COLORS[i],
    detail: CATEGORY_DETAILS[i],
  }));
}

export const release = { national, municipal, detail };
export const municipalRows = municipal.rows;
export { years, revenue, provinces };

export const DETAIL_LABELS: Record<string, string> = {
  "1800": "Property rates",
  "2022": "Revenue before capital transfers",
  "2023": "Service charges",
  "2025": "Other revenue",
  "2900": "Revenue before capital transfers and contributions",
  "3100": "Employee costs",
  "3200": "Councillor remuneration",
  "3300": "Bulk electricity purchases",
  "3800": "Contracted services",
};
export const DETAIL_KEYS = [
  "1800",
  "2023",
  "2025",
  "2900",
  "3100",
  "3200",
  "3300",
  "3800",
] as const;

export const METROS: Record<string, number> = {
  BUF: 0,
  NMA: 0,
  CPT: 8,
  ETH: 3,
  EKU: 2,
  JHB: 2,
  TSH: 2,
  MAN: 1,
};
const DISTRICT_RANGES: number[][] = [
  [10, 12, 13, 14, 15, 44],
  [16, 18, 19, 20],
  [42, 48],
  [21, 22, 23, 24, 25, 26, 27, 28, 29, 43],
  [33, 35, 36, 47],
  [30, 31, 32],
  [37, 38, 39, 40],
  [6, 7, 8, 9, 45],
  [1, 2, 3, 4, 5],
];
const PREFIXES = ["EC", "FS", "GT", "KZN", "LIM", "MP", "NW", "NC", "WC"];
export const TOWN_ALIASES: Record<string, string> = {
  CPT: "Khayelitsha · Simon’s Town · Macassar · Happy Valley",
  ETH: "Durban",
  TSH: "Pretoria",
  NMA: "Gqeberha · Port Elizabeth",
  BUF: "East London",
  WC024: "Franschhoek",
  EKU: "Benoni · Boksburg",
  MAN: "Bloemfontein",
  KZN225: "Pietermaritzburg",
};

export function provinceOf(id: string) {
  if (METROS[id] !== undefined) return METROS[id];
  if (id.startsWith("DC"))
    return DISTRICT_RANGES.findIndex((list) => list.includes(Number(id.slice(2))));
  return PREFIXES.findIndex((prefix) => id.startsWith(prefix));
}

export function municipalitiesInProvince(index: number) {
  return municipal.rows.filter((row) => provinceOf(row.id) === index);
}

export function detailValue(key: string, id: string) {
  const values = (detail as Record<string, { values: Record<string, number> }>)[key]?.values;
  const value = values?.[id];
  return Number.isFinite(value) ? value : undefined;
}

export function coverageOf(id: string) {
  const available = DETAIL_KEYS.filter((key) => detailValue(key, id) !== undefined).length;
  const ratio = available / DETAIL_KEYS.length;
  return {
    label:
      ratio >= 0.85
        ? ("Full" as const)
        : ratio >= 0.35
          ? ("Partial" as const)
          : ("Baseline only" as const),
    available,
    total: DETAIL_KEYS.length,
    ratio,
  };
}

export function coverageOfProvince(index: number) {
  const rows = municipalitiesInProvince(index);
  const available = rows.reduce((sum, row) => sum + coverageOf(row.id).available, 0);
  const total = Math.max(1, rows.length * DETAIL_KEYS.length);
  const ratio = available / total;
  return {
    label:
      ratio >= 0.85
        ? ("Full" as const)
        : ratio >= 0.35
          ? ("Partial" as const)
          : ("Baseline only" as const),
    available,
    total,
    ratio,
  };
}

export const PROVENANCE = {
  vulekamali: "https://vulekamali.gov.za/",
  etenders: "https://data.etenders.gov.za/",
  statsSa: "https://www.statssa.gov.za/",
  treasury:
    "https://www.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf",
  review: "https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf",
  sars: "https://www.sars.gov.za/wp-content/uploads/Docs/TaxStats/2026TaxStats/2026-Tax-Statistics-Main-document.pdf",
  municipal: municipal.url,
};
