// Printed in the 2024 Budget Review, Table 8. The 2026 outcome shows a dash for reserve.
export const table8 = { planSubtotal: 2363996.1, reserve: 5000 } as const;

// Work in tenths of R million, the precision of both tables. A missing amount
// cannot be compared. A zero plan supports a difference but no percentage.
export function variance(plan: number | null | undefined, actual: number | null | undefined) {
  if (plan == null || actual == null || plan < 0 || actual < 0) return null;
  const budget = Math.round(plan * 10),
    spent = Math.round(actual * 10);
  if (!Number.isSafeInteger(budget) || !Number.isSafeInteger(spent)) return null;
  const diff = spent - budget;
  const magnitude = budget ? Math.round((Math.abs(diff) * 10000) / budget) : 0;
  return { amount: diff / 10, percent: budget ? (Math.sign(diff) * magnitude) / 100 || 0 : null };
}
