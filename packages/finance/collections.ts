// SARS Tax Statistics 2026, Tables 2.4 and 2.10, tax year ending February 2025.
export const assessmentCoverage = { expected: 10088564, assessed: 8715336 } as const;

export function taxMix(total: number, individuals: number, companies: number, vat: number) {
  const other = total - individuals - companies - vat;
  if (![total, individuals, companies, vat, other].every((n) => Number.isSafeInteger(n) && n > 0))
    throw Error("Invalid tax residual");
  return [individuals, vat, companies, other];
}
