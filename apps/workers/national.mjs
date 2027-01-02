import { assessmentCoverage, taxMix } from "../../packages/finance/collections.ts";
import { contracts } from "./contracts.mjs";
import { compareTables } from "./comparison.mjs";
import { treasury, sars, provinces } from "../../packages/finance/index.ts";
export const sources = {
  comparison: {
    url: ["2024", "2026"].map(
      (y) =>
        "https://archive.treasury.gov.za/documents/national%20budget/" + y + "/review/FullBR.pdf",
    ),
    pages: [266, 259],
  },
  contracts: {
    url: ["06", "07"].map(
      (m) => "https://data.etenders.gov.za/Home/DownloadFile/?fileName=01" + m + "2026.json",
    ),
  },
  budget: { url: treasury, pages: [1] },
  tax: { url: sars, pages: [32, 80] },
  projects: {
    url: "https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf",
    pages: [196],
  },
};
function requireData(value, reason) {
  if (!value) throw Error(reason);
  return value;
}
const clean = (s) => s.replace(/\s+/g, " ").trim();
const amount = (s) => Number(s.replaceAll(" ", ""));
export function plan(text) {
  const table = clean(text)
    .split("CONSOLIDATED GOVERNMENT EXPENDITURE BY FUNCTION R billion ")[1]
    ?.split("BUDGET FRAMEWORK")[0];
  requireData(
    table?.startsWith("2025/26 2026/27 2027/28 2028/29"),
    "Budget years or units changed",
  );
  const labels = [
    "Learning and culture",
    "Social development",
    "Debt-service costs",
    "Health",
    "Community development",
    "Economic development",
    "Peace and security",
    "General public services",
    "Payments for financial assets",
    "Contingency reserve",
    "Consolidated expenditure",
  ];
  const values = labels.map((label, i) => {
    const parts = table.split(label + " ");
    requireData(parts.length === 2, "Missing or duplicate " + label);
    const fields = requireData(
      parts[1].match(/^((?:(?:\d{1,3}(?: \d{3})*\.\d|–) ){4})(?!\d+\.\d )/),
      "Invalid amounts " + label,
    );
    return fields[1].match(/\d{1,3}(?: \d{3})*\.\d|–/g).map((s, j) => {
      if (s === "–" && i === 9 && j === 0) return 0;
      return requireData(amount(s), "Invalid budget number");
    });
  });
  const totals = values.pop();
  totals.forEach((n, j) =>
    requireData(
      Math.abs(values.reduce((a, row) => a + row[j], 0) - n) < 0.21,
      "Budget total mismatch",
    ),
  );
  return { values, totals };
}
export function collections(first, second) {
  const table = clean(first)
    .split("Table 1.5: Nominal Tax Collections,")[1]
    ?.split("1. Compounded")[0];
  requireData(
    table &&
      /RmillionIndividuals.*Companies.*Value-addedTax.*TaxRevenue/.test(table.replaceAll(" ", "")),
    "Unexpected tax columns",
  );
  const history = ["2009/10", "2013/14", "2017/18", "2021/22", "2025/26"].map((year, i) => {
    const pattern = i
      ? /(\d{3} \d{3}) [\d.]+% (\d{3} \d{3}) [\d.]+% (\d{3} \d{3}) [\d.]+% ((?:\d )?\d{3} \d{3}) [\d.]+%/g
      : /(\d{3} \d{3}) (\d{3} \d{3}) (\d{3} \d{3}) (\d{3} \d{3})/g;
    const matches = [...table.matchAll(new RegExp(year + " " + pattern.source, "g"))];
    requireData(matches.length === 1, "Invalid collection row " + year);
    const [pit, cit, vat, total] = matches[0].slice(1).map(amount);
    return { year, values: taxMix(total, pit, cit, vat), total };
  });
  requireData(
    clean(second).includes(
      "Table 2.10: Assessed individual taxpayers by province, 2024 - 2025 (based on taxpayers’ residence)",
    ),
    "Unexpected assessment years",
  );
  const rows = second.split("Percentage of total")[0].split("\n").map(clean);
  const tableRows = rows.filter((row) => /^[A-Za-z -]+ \d[ \d]*$/.test(row));
  requireData(tableRows.length === provinces.length + 1, "Unexpected residence rows");
  const assessed = [...provinces.map((p) => p[0]), "Total"].map((name) => {
    const lines = rows.filter((l) => l.startsWith(name + " "));
    requireData(lines.length === 1, "Missing or duplicate " + name);
    if (name === "Total") {
      const count = assessmentCoverage.assessed.toLocaleString("en-US").replaceAll(",", " ");
      requireData(lines[0].includes(" " + count + " "), "Assessment coverage changed");
    }
    const match = requireData(
      lines[0].slice(name.length + 1).match(/^[\d ]+ (\d{1,3} \d{3}) \d{3} \d{3}$/),
      "Invalid assessment " + name,
    );
    return requireData(amount(match[1]), "Invalid assessed amount");
  });
  const assessmentTotal = assessed.pop();
  requireData(assessed.reduce((a, b) => a + b, 0) === assessmentTotal, "Assessment total mismatch");
  return { history, assessed, assessmentTotal };
}
export function projects(page) {
  requireData(
    page.text.includes("Table D.8 Other major public-sector infrastructure projects") &&
      page.text.includes("2026 BUDGET REVIEW"),
    "Wrong infrastructure report",
  );
  const fields = page.items.filter(
    (i) => i.str.trim() && i.transform[5] < 700 && i.transform[5] > 230,
  );
  const anchors = fields
    .filter((i) => i.transform[4] > 480)
    .sort((a, b) => b.transform[5] - a.transform[5]);
  requireData(anchors.length === 14, "Project row count changed");
  const records = anchors.map((a, index) => {
    const row = fields.filter(
      (i) =>
        i.transform[5] <= a.transform[5] + 1 &&
        i.transform[5] > (anchors[index + 1]?.transform[5] ?? 0) + 1,
    );
    const column = (x, r) =>
      clean(
        row
          .filter((i) => i.transform[4] >= x && i.transform[4] < r)
          .map((i) => i.str)
          .join(" "),
      );
    const name = column(100, 210),
      stage = column(210, 270);
    const price = requireData(
      a.str.trim().match(/^R(\d+(?:\.\d+)?) billion$/),
      "Project units changed",
    );
    requireData(
      name.length > 5 &&
        [
          "Implementation",
          "Feasibility",
          "Procurement",
          "Concept design",
          "Construction",
          "Various",
        ].includes(stage) &&
        Number(price[1]) > 0,
      "Unexpected project " + name + " " + stage,
    );
    return { name, stage, millions: Math.round(Number(price[1]) * 1000) };
  });
  requireData(new Set(records.map((r) => r.name)).size === 14, "Duplicate project");
  return records;
}
export async function extract(key, bytes) {
  if (key === "contracts") return contracts(bytes);
  if (key === "comparison") {
    const pages = [];
    for (const [i, file] of bytes.entries())
      pages.push(await readPdf(file, [sources.comparison.pages[i]]));
    return compareTables(pages[0][0].text, pages[1][0].text);
  }
  const pages = await readPdf(bytes, sources[key].pages);
  if (key === "budget") return plan(pages[0].text);
  if (key === "tax") return collections(pages[0].text, pages[1].text);
  return projects(pages[0]);
}
async function readPdf(bytes, numbers) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, verbosity: 0 });
  try {
    const doc = await task.promise;
    const pages = [];
    for (const page of numbers) {
      const { items } = await (await doc.getPage(page)).getTextContent();
      pages.push({
        items,
        text: items
          .map((i) => i.str + (i.hasEOL ? "\n" : " "))
          .join("")
          .replace(/[ \t]+/g, " "),
      });
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
