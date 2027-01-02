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
} from "../data";
import { payroll, rates, sars } from "../../../../packages/finance";
import { formatMoney } from "./format";
import { ALIASES, amountIn, displayWord, municipalMatches, unknownWords } from "./ask-lexicon";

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

type BudgetRow = ReturnType<typeof budgetRows>[number];

/** Rows named directly or through an English or Afrikaans alias, in question order. */
function categoriesIn(q: string, rows: BudgetRow[]) {
  const found: { row: BudgetRow; at: number }[] = [];
  for (const row of rows) {
    let at = q.indexOf(row.name.toLowerCase());
    if (at === -1) {
      const alias = ALIASES.find(([, name]) => name === row.name);
      const match = alias?.[0].exec(q);
      if (match) at = match.index;
    }
    if (at !== -1) found.push({ row, at });
  }
  return found.sort((a, b) => a.at - b.at).map((hit) => hit.row);
}

function provinceAnswer(index: number) {
  const [name, assessed] = provinces[index];
  const coverage = coverageOfProvince(index);
  return `${name} had R${assessed.toLocaleString("en-US")} million in personal income tax assessed for 2024/25, based on where taxpayers lived. This is ${((100 * assessed) / release.national.tax.assessmentTotal).toFixed(1)}% of R${release.national.tax.assessmentTotal.toLocaleString("en-US")} million assessed. This table gives no separate amount for unknown addresses or provincial cash collections. Municipal baseline coverage is ${coverage.label} (${coverage.available} of ${coverage.total} tracked fields). Residence assessments are separate from provincial transfers.`;
}

function shareSentence(categories: BudgetRow[], year: string) {
  const parts = categories.map((row) => `${row.name} takes ${formatMoney(row.fraction * 100)}`);
  const list = parts.length === 2 ? `${parts[0]}, while ${parts[1]}` : parts.join("; ");
  return `In the ${year}, ${list} of every R100. These are planned national shares, not money already spent.`;
}

/** A planned share beside an outcome question, so the plan is never read as money spent. */
function planSentence(categories: BudgetRow[], year: string) {
  const parts = categories.map((row) => `${row.name} is ${formatMoney(row.fraction * 100)}`);
  return `In the ${year}, ${parts.join(", ")} of every R100.`;
}

const PROVINCE_SOURCES = [SRC.sars, SRC.municipal];
/** Provincial budgets are not split by department in this app, so say so beside a national share. */
const PROVINCE_CATEGORY_NOTE =
  "Provincial spending is not split by department here, so the category share above is national.";
/** In-app destinations that show the figures an answer cites. */
const VIEW = {
  spending: { label: "Open Spending", href: "#spending" },
  places: { label: "Open Places", href: "#places" },
  collected: { label: "Open Collected", href: "#collected" },
  myTax: { label: "Open My Tax", href: "#my-tax" },
};

export function answerQuestion(input: string, defaultYear = 1): AskAnswer {
  const original = input.trim();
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

  const amount = amountIn(q);
  const salaryWords =
    /salary|salaris|\bloon\b|paye|\buif\b|take-?home|payslip|payroll|calculator/.test(q);
  const payPhrase =
    /\b(i|we|you|they|someone)\b.*\b(pay|earn|get|take home)\b|\btax on\b|\bnet pay\b|\bgross pay\b/.test(
      q,
    );
  if (salaryWords || (payPhrase && amount !== null)) {
    if (amount !== null) {
      try {
        const personal = payroll(amount, 0, 0, 0, false);
        return {
          text: `On a salary of ${formatMoney(amount, 0)} a month, My Tax estimates PAYE ${formatMoney(personal.paye)}, UIF ${formatMoney(personal.uif)} and take-home ${formatMoney(personal.net)} for someone under 65 with no retirement contribution or medical aid. Open My Tax to change age, retirement and medical aid. This runs entirely on your device; your salary is never sent, saved or placed in the address bar.`,
          sources: [VIEW.myTax, SRC.sars, SRC.paye],
        };
      } catch {
        /* fall through to the example */
      }
    }
    const example = payroll(25000, 0, 0, 0, false);
    return {
      text: `My Tax estimates PAYE and UIF entirely on your device. For example, R25,000 a month gives PAYE ${formatMoney(example.paye)}, UIF ${formatMoney(example.uif)} and take-home ${formatMoney(example.net)}. Your salary is never sent, saved or placed in the address bar.`,
      sources: [VIEW.myTax, SRC.sars, SRC.paye],
    };
  }

  if (/\bwhat('s| is) vat\b|\bvat mean|\bexplain vat\b/.test(q)) {
    const latest = release.national.tax.history.at(-1);
    const vat = revenue.findIndex(([name]) => name === "VAT");
    const value = latest && vat !== -1 ? latest.values[vat] : 0;
    return {
      text:
        latest && vat !== -1
          ? `VAT, or value-added tax, is charged on the sale of most goods and services. In ${latest.year}, VAT accounted for ${formatMoney(value, 0)} million of ${formatMoney(latest.total, 0)} million collected, or ${formatMoney((value / latest.total) * 100, 2)} of every R100.`
          : "VAT, or value-added tax, is charged on the sale of most goods and services.",
      sources: [VIEW.collected, SRC.sars],
    };
  }

  if (
    /why.*\b(tax|paye|pay)\b.*(high|so much|more)|how (is|are) (my )?tax(es)? (calculated|worked out)/.test(
      q,
    )
  ) {
    return {
      text: "Your PAYE depends on your taxable income after the retirement deduction, the SARS 2026/27 brackets, the age rebate and any medical-aid credit. Open My Tax to see how each step changes your estimate; it runs on this device and is an illustration, not a SARS assessment.",
      sources: [VIEW.myTax, SRC.sars, SRC.paye],
    };
  }

  const query = spendingQuestion(q, defaultYear);
  const yearIndex = query.index ?? defaultYear;
  const year = years[yearIndex] ?? "";
  const rows = budgetRows(yearIndex);
  const categories = categoriesIn(q, rows);
  const provinceIndex = provinces.findIndex(([name]) => q.includes(name.toLowerCase()));

  if (query.message && provinceIndex >= 0) {
    const plan =
      categories.length && query.message.startsWith("For ") ? planSentence(categories, year) : "";
    const parts = [query.message];
    if (plan) parts.push(plan);
    parts.push(provinceAnswer(provinceIndex));
    if (plan) parts.push(PROVINCE_CATEGORY_NOTE);
    return {
      text: parts.join(" "),
      sources: [VIEW.spending, VIEW.places, SRC.highlights, SRC.review, ...PROVINCE_SOURCES],
    };
  }
  if (
    query.message &&
    (categories.length > 0 ||
      /r100|split|spending|budget|mtbps|adjustment|outcome|government spend|spent|outturn/.test(q))
  ) {
    const plan =
      categories.length && query.message.startsWith("For ")
        ? planSentence(categories, year) + " "
        : "";
    return {
      text: plan + query.message,
      sources: [
        VIEW.spending,
        SRC.highlights,
        { label: "October 2026 adjustments", href: adjustments },
        { label: "March 2026 statement", href: march },
      ],
    };
  }
  if (provinceIndex >= 0) {
    if (categories.length)
      return {
        text: `${shareSentence(categories, year)} ${provinceAnswer(provinceIndex)} ${PROVINCE_CATEGORY_NOTE}`,
        sources: [
          VIEW.spending,
          VIEW.places,
          SRC.review,
          SRC.highlights,
          SRC.vulekamali,
          ...PROVINCE_SOURCES,
        ],
      };
    return { text: provinceAnswer(provinceIndex), sources: [VIEW.places, ...PROVINCE_SOURCES] };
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
        sources: [VIEW.collected, SRC.sars],
      };
    const { year: collectYear, total, values } = row;
    const i = revenue.findIndex(
      ([name]) =>
        q.includes(name.toLowerCase()) ||
        (name === "Corporate income tax" && q.includes("company tax")),
    );
    if (i !== -1)
      return {
        text:
          "In " +
          collectYear +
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
        sources: [VIEW.collected, SRC.sars],
      };
    const mix = revenue
      .map(([name], j) => name + " " + formatMoney((values[j] / total) * 100, 2))
      .join(", ");
    return {
      text:
        "SARS collected " +
        formatMoney(total, 0) +
        " million in " +
        collectYear +
        ". Each R100 included " +
        mix +
        ".",
      sources: [VIEW.collected, SRC.sars],
    };
  }

  if (categories.length === 1) {
    const category = categories[0];
    return {
      text: `${category.name} takes ${formatMoney(category.fraction * 100)} of every R100 in the ${year}. ${category.detail} This is a planned national share, not money already spent.`,
      sources: [VIEW.spending, SRC.review, SRC.highlights, SRC.vulekamali],
    };
  }
  if (categories.length > 1)
    return {
      text: shareSentence(categories, year),
      sources: [VIEW.spending, SRC.review, SRC.highlights, SRC.vulekamali],
    };

  if (/tender|contract|ocds|etenders|procurement|award|kontrak/.test(q)) {
    const contracts = release.national.contracts;
    return {
      text: `The reviewed eTenders OCDS (ocds-9t57fa) snapshot contains ${contracts.length} distinct contract records for June and July 2026. Award and contract amounts differ on all of them, so they are not treated as payments or linked to projects.`,
      sources: [SRC.etenders],
    };
  }
  if (/project|projects|infrastructure|construction|build|projek|bou/.test(q)) {
    return {
      text: `There are ${release.national.projects.length} followed projects from the 2026 Budget Review Table D.8, with seven earlier observations. Stages are reported separately from estimated cost; elapsed time never implies completion.`,
      sources: [SRC.review],
    };
  }
  if (/coverage|fresh|source|updated|offline|cache|dekking/.test(q)) {
    return {
      text:
        budgetCoverage +
        " Other reports include 2025/26 SARS collections, the audited municipal baseline for the year ending June 2024, a 2024/25 plan-versus-outcome comparison, and June–July 2026 eTenders contracts. The app shell and dataset are precached for offline use.",
      sources: [SRC.review, SRC.sars, SRC.municipal],
    };
  }

  const matches = municipalMatches(q);
  if (matches.length === 1) {
    const row = matches[0];
    const coverage = coverageOf(row.id);
    const province = provinces[provinceOf(row.id)]?.[0] ?? "South Africa";
    return {
      text: `${row.name} (${province}) has audited spending of ${formatMoney(row.total / 1e6, 1)} million for the year ending June 2024. Data coverage is ${coverage.label}: ${coverage.available} of ${coverage.total} tracked financial fields are reported.`,
      sources: [VIEW.places, SRC.municipal, SRC.vulekamali],
    };
  }
  if (matches.length > 1) {
    return {
      text: `I found ${matches
        .slice(0, 3)
        .map((row) => row.name)
        .join(
          ", ",
        )}${matches.length > 3 ? " and others" : ""}. Ask about one municipality by its full name to see its audited baseline and coverage.`,
      sources: [VIEW.places, SRC.municipal],
    };
  }

  const unknown = unknownWords(q);
  if (unknown.length) {
    const label = unknown
      .slice(0, 2)
      .map((word) => `“${displayWord(original, word)}”`)
      .join(" and ");
    return {
      text: `I have no reviewed figures for ${label} in this app. I only answer from the downloaded budget, tax, municipal, tender and project snapshots — ask about a spending category, a province, a municipality, tax collections, tenders, projects or your own salary.`,
      sources: [],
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
      sources: [VIEW.spending, SRC.highlights, SRC.review],
    };
  }

  return {
    text: "I can only answer from reviewed figures in My Tax SA. Try asking about Health, a province such as Gauteng, tax collections, tenders, or use My Tax for a private payslip estimate.",
    sources: [],
  };
}
