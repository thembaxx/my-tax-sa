// Fixed to the four columns of the February 2026 Highlights. Changing editions
// requires reviewing the scope, stages and original/outcome pair together.
export const highlights = [
  {
    label: "2025/26 revised estimate",
    detail:
      "Treasury updated its forecast before the year ended. The March statement covers national government alone.",
  },
  {
    label: "2026/27 original plan",
    detail:
      "These are the amounts proposed in February. The October adjustments cover national departments and have a different scope.",
  },
  {
    label: "2027/28 estimate",
    detail: "This is a forecast made in February 2026. The budget for that year can change.",
  },
  {
    label: "2028/29 estimate",
    detail: "This is a forecast made in February 2026. The budget for that year can change.",
  },
] as const;
export const adjustments =
  "https://vulekamali.gov.za/datasets/adjusted-estimates-of-national-expenditure/adjusted-estimates-of-national-expenditure-2026-27";
export const march = "https://www.treasury.gov.za/comm_media/press/monthly/2605/press.pdf";
export const coverage =
  "The R100 shares use the February 2026 Budget. Only 2024/25 has a checked pair of original and reported figures here.";

export function spendingQuestion(question: string, fallback: number) {
  const explicit = question.match(/\b20\d{2}\s*[/-]\s*(?:20)?(\d{2})\b/g);
  const requested = explicit?.map((y) => y.slice(0, 4) + "/" + y.slice(-2));
  const index = requested
    ? highlights.findIndex((h) => h.label.startsWith(requested[0] + " "))
    : fallback;
  if (requested && new Set(requested).size > 1)
    return { message: "Choose one financial year at a time. " + coverage };
  if (requested?.[0] === "2024/25")
    return {
      message:
        "Open Plan vs outcome in Spending for 2024/25. It groups costs differently from the R100 view.",
    };
  if (!highlights[index]) return { message: "That year is outside the R100 view. " + coverage };
  if (/\boriginal\b/i.test(question) && index !== 1)
    return { message: "The only original R100 plan here is for 2026/27. " + coverage };
  if (
    /\b(adjust\w*|mtbps|october|latest|revised)\b/i.test(question) &&
    !(index === 0 && /revised/i.test(question) && !/adjust|mtbps|october|latest/i.test(question))
  )
    return {
      message:
        "The October 2026 adjusted estimates cover national departments. We keep those adjustments separate. " +
        coverage,
    };
  if (/\b(actual\w*|outcomes?|spent|paid|final|audited|outturns?)\b/i.test(question))
    return {
      message:
        "For " +
        highlights[index].label.split(" ")[0] +
        ", the R100 chart shows a plan or estimate. " +
        coverage,
    };
  return { index };
}
