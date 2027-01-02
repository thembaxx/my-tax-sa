import {
  spendingQuestion,
  adjustments,
  march,
  coverage as budgetCoverage,
} from "../../../../packages/finance/editions";
import {
  PROVENANCE,
  budgetRows,
  coverageOf,
  coverageOfProvince,
  provinceOf,
  provinces,
  release,
  revenue,
  years,
  municipalRows,
} from "../data";
import { payroll, rates, sars } from "../../../../packages/finance";
import { formatMoney } from "./format";

export type AskSource = { label: string; href: string };
export type AskAnswer = { text: string; sources: AskSource[] };

export const SUGGESTIONS = [
  "How much of R100 goes to Health?",
  "Where does the money come from?",
  "Tell me about Gauteng",
  "What do the tenders show?",
] as const;

const SRC = {
  review: { label: "2026 Budget Review", href: PROVENANCE.review },
  highlights: { label: "Budget Highlights", href: PROVENANCE.treasury },
  sars: { label: "SARS Tax Statistics 2026", href: sars },
  paye: { label: "SARS PAYE guide", href: rates },
  vulekamali: { label: "vulekamali", href: PROVENANCE.vulekamali },
  etenders: { label: "eTenders OCDS", href: PROVENANCE.etenders },
  municipal: { label: "Treasury municipal data", href: PROVENANCE.municipal },
  stats: { label: "Stats SA", href: PROVENANCE.statsSa },
};

const STOP = new Set([
  "about",
  "spending",
  "budget",
  "where",
  "money",
  "taxes",
  "province",
  "municipality",
  "national",
  "government",
  "health",
  "school",
  "salary",
  "tender",
  "tenders",
  "project",
  "projects",
  "coverage",
  "source",
  "sources",
  "data",
  "does",
  "much",
  "what",
  "tell",
  "show",
  "please",
  "r100",
]);

const ALIASES: [RegExp, string][] = [
  [/debt|interest|borrow/, "Debt-service costs"],
  [/learn|school|educat|universit/, "Learning and culture"],
  [/social|grant|welfare/, "Social development"],
  [/health|hospital|clinic|medic/, "Health"],
  [/community|housing|local service/, "Community development"],
  [/economic|transport|agricult|industry/, "Economic development"],
  [/police|court|defence|safety|prison/, "Peace and security"],
  [/administration|public service/, "General public services"],
  [/financial asset|investment/, "Financial asset payments"],
  [/contingency|reserve/, "Contingency reserve"],
];

export function answerQuestion(input: string, defaultYear = 1): AskAnswer {
  const q = input.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
  if (!q)
    return {
      text: "Ask a question about the reviewed budget, places, tax or tenders.",
      sources: [],
    };

  if (/^(hi|hello|hey|help|what can you answer)\b/.test(q)) {
    return {
      text: "I answer only from reviewed figures on this device — no account, no network call and no AI arithmetic. Try a spending category, a province or municipality, tax collections, tenders or infrastructure projects.",
      sources: [SRC.review, SRC.sars],
    };
  }

  const provinceIndex = provinces.findIndex(([name]) => q.includes(name.toLowerCase()));
  if (provinceIndex >= 0 && !/salary|payroll|payslip|paye/.test(q)) {
    const [name, assessed] = provinces[provinceIndex];
    const coverage = coverageOfProvince(provinceIndex);
    return {
      text: `${name} had R${assessed.toLocaleString("en-US")} million in personal income tax assessed for 2024/25, based on where taxpayers lived. This is ${((100 * assessed) / release.national.tax.assessmentTotal).toFixed(1)}% of R${release.national.tax.assessmentTotal.toLocaleString("en-US")} million assessed. This table gives no separate amount for unknown addresses or provincial cash collections. Municipal baseline coverage is ${coverage.label} (${coverage.available} of ${coverage.total} tracked fields). Residence assessments are separate from provincial transfers.`,
      sources: [SRC.sars, SRC.municipal],
    };
  }

  if (
    /where.*(money|tax).*come|tax collected|collections|sars|revenue|personal income tax|company tax|corporate income tax|other taxes|\bvat\b/.test(
      q,
    )
  ) {
    const { history } = release.national.tax;
    const requested = q.match(/\b20\d{2}\s*[-/]\s*(?:20)?\d{2}\b/g);
    const row = requested
      ? history.find((r) => r.year === requested[0].slice(0, 4) + "/" + requested[0].slice(-2))
      : history.at(-1);
    if (!row || (requested?.length ?? 0) > 1)
      return {
        text: "Select one of the five collection years in Collected. The series starts in 2009/10 and ends in 2025/26, with four years between points.",
        sources: [SRC.sars],
      };
    const { year, total, values } = row;
    const i = revenue.findIndex(
      ([name]) =>
        q.includes(name.toLowerCase()) ||
        (name === "Corporate income tax" && q.includes("company tax")),
    );
    if (i !== -1)
      return {
        text:
          "In " +
          year +
          ", " +
          revenue[i][0] +
          " accounted for " +
          formatMoney(values[i], 0) +
          " million of " +
          formatMoney(total, 0) +
          " million collected, or " +
          formatMoney((values[i] / total) * 100, 2) +
          " of every R100." +
          (i === 3 ? " This is what remains after personal income tax, company tax and VAT." : ""),
        sources: [SRC.sars],
      };
    const mix = revenue
      .map(([name], j) => name + " " + formatMoney((values[j] / total) * 100, 2))
      .join(", ");
    return {
      text:
        "SARS collected " +
        formatMoney(total, 0) +
        " million in " +
        year +
        ". Each R100 included " +
        mix +
        ".",
      sources: [SRC.sars],
    };
  }

  if (/salary|paye|uif|take-?home|payslip|payroll|calculator/.test(q)) {
    const example = payroll(25000, 0, 0, 0, false);
    return {
      text: `My Tax estimates PAYE and UIF entirely on your device. For example, R25,000 a month gives PAYE ${formatMoney(example.paye)}, UIF ${formatMoney(example.uif)} and take-home ${formatMoney(example.net)}. Your salary is never sent, saved or placed in the address bar.`,
      sources: [SRC.sars, SRC.paye],
    };
  }

  const query = spendingQuestion(q, defaultYear);
  const yearIndex = query.index ?? defaultYear;
  const year = years[yearIndex];
  const rows = budgetRows(yearIndex);
  const direct = rows.find((row) => q.includes(row.name.toLowerCase()));
  const alias = ALIASES.find(([pattern]) => pattern.test(q));
  const category = direct ?? rows.find((row) => alias?.[1] === row.name);
  if (
    query.message &&
    (category ||
      /r100|split|spending|budget|mtbps|adjustment|outcome|government spend|spent|outturn/.test(q))
  )
    return {
      text: query.message,
      sources: [
        SRC.highlights,
        { label: "October 2026 adjustments", href: adjustments },
        { label: "March 2026 statement", href: march },
      ],
    };
  if (category) {
    return {
      text: `${category.name} takes ${formatMoney(category.fraction * 100)} of every R100 in the ${year}. ${category.detail} This is a planned national share, not money already spent.`,
      sources: [SRC.review, SRC.highlights, SRC.vulekamali],
    };
  }
  if (/\br100\b|split|spending|budget/.test(q)) {
    const top = [...rows]
      .sort((a, b) => b.fraction - a.fraction)
      .slice(0, 3)
      .map((row) => `${row.name} ${formatMoney(row.fraction * 100)}`)
      .join(", ");
    return {
      text: `In the ${year}, the three largest shares of every R100 are ${top}. Tap a category on the landing page or ask about one by name for its full detail.`,
      sources: [SRC.highlights, SRC.review],
    };
  }

  if (/tender|contract|ocds|etenders|procurement|award/.test(q)) {
    const contracts = release.national.contracts;
    return {
      text: `The reviewed eTenders OCDS (ocds-9t57fa) snapshot contains ${contracts.length} distinct contract records for June and July 2026. Award and contract amounts differ on all of them, so they are not treated as payments or linked to projects.`,
      sources: [SRC.etenders],
    };
  }
  if (/project|infrastructure|construction|build/.test(q)) {
    return {
      text: `There are ${release.national.projects.length} followed projects from the 2026 Budget Review Table D.8, with seven earlier observations. Stages are reported separately from estimated cost; elapsed time never implies completion.`,
      sources: [SRC.review],
    };
  }
  if (/coverage|fresh|source|updated|offline|cache/.test(q)) {
    return {
      text:
        budgetCoverage +
        " Other reports include 2025/26 SARS collections, the audited municipal baseline for the year ending June 2024, a 2024/25 plan-versus-outcome comparison, and June–July 2026 eTenders contracts. The app shell and dataset are precached for offline use.",
      sources: [SRC.review, SRC.sars, SRC.municipal],
    };
  }

  const tokens = q.split(/[^a-z0-9-]+/).filter((word) => word.length >= 5 && !STOP.has(word));
  const matches = municipalRows.filter((row) =>
    tokens.some((token) => row.name.toLowerCase().includes(token)),
  );
  if (matches.length === 1) {
    const row = matches[0];
    const coverage = coverageOf(row.id);
    const province = provinces[provinceOf(row.id)]?.[0] ?? "South Africa";
    return {
      text: `${row.name} (${province}) has audited spending of ${formatMoney(row.total / 1e6, 1)} million for the year ending June 2024. Data coverage is ${coverage.label}: ${coverage.available} of ${coverage.total} tracked financial fields are reported.`,
      sources: [SRC.municipal, SRC.vulekamali],
    };
  }
  if (matches.length > 1) {
    return {
      text: `I found ${matches
        .slice(0, 3)
        .map((row) => row.name)
        .join(
          ", ",
        )}. Ask about one municipality by its full name to see its audited baseline and coverage.`,
      sources: [SRC.municipal],
    };
  }

  return {
    text: "I can only answer from reviewed figures in My Tax SA. Try asking about Health, a province such as Gauteng, tax collections, tenders, or use My Tax for a private payslip estimate.",
    sources: [],
  };
}
