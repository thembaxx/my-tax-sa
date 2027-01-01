const functions = [
  "General public services",
  "Education",
  "Social protection",
  "Health",
  "Economic affairs",
  "Housing and community amenities",
  "Public order and safety",
  "Defence",
  "Environmental protection",
  "Recreation and culture",
];
export function compareTables(plan, actual) {
  function parse(text, original) {
    const rows = text.split("\n").map((s) => s.trim().replace(/\s+/g, " "));
    if (
      !text.includes("Table 8") ||
      !text.includes("R million") ||
      !text.includes(
        original ? "2023/24 2024/25 2025/26 2026/27" : "2022/23 2023/24 2024/25 2025/26",
      ) ||
      !text.includes(original ? "Budget" : "Outcome")
    )
      throw Error("Unexpected Table 8 period");
    function read(label) {
      const matches = rows.filter((s) =>
        original ? s.endsWith(" " + label) : s.startsWith(label + " ") && !s.includes("elsewhere"),
      );
      if (matches.length !== 1) throw Error("Missing or repeated " + label);
      const row = matches[0]
        .replace(label, "")
        .replace("2)", "")
        .replace(/\d+(?:\.\d+)?%/g, "")
        .trim();
      const nums = row.match(/\d{1,3}(?: \d{3})*\.\d/g) || [];
      if (nums.length !== (original ? 3 : 4) || row.replace(/\d{1,3}(?: \d{3})*\.\d/g, "").trim())
        throw Error("Unexpected values for " + label);
      return Number(nums[original ? 0 : 2].replaceAll(" ", ""));
    }
    const values = functions.map((label) => read(label));
    const total = read("Total consolidated expenditure");
    const reserve = original ? read("Contingency reserve") : 0;
    if (Math.abs(values.reduce((a, b) => a + b, reserve) - total) > 0.55)
      throw Error("Table 8 total mismatch");
    return [total, ...values];
  }
  const a = parse(plan, true),
    b = parse(actual, false);
  return ["All spending", ...functions].map((name, i) => ({ name, plan: a[i], actual: b[i] }));
}
