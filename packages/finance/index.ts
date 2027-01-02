export const treasury =
  "https://www.treasury.gov.za/documents/National%20Budget/2026/2026%20Budget%20Highlights.pdf";
export const sars =
  "https://www.sars.gov.za/wp-content/uploads/Docs/TaxStats/2026TaxStats/2026-Tax-Statistics-Main-document.pdf";
export const rates =
  "https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G21-Guide-for-Employers-iro-Employees-Tax-for-2027-External-Guide.pdf";
export const years = [
  "2025/26 revised estimate",
  "2026/27 original plan",
  "2027/28 estimate",
  "2028/29 estimate",
];
export const totals = [2578.9, 2669.7, 2768.1, 2893.4];
export const categories = [
  [
    "Learning and culture",
    "#FFEE66",
    "Schools, universities, skills training, libraries, sport and the arts.",
    514.3,
    527.2,
    552.2,
    568.7,
  ],
  [
    "Social development",
    "#FFAD87",
    "Social grants and services for children, older people and people with disabilities.",
    412.2,
    446.6,
    452.9,
    466.4,
  ],
  [
    "Debt-service costs",
    "#FF5A2C",
    "The cost of servicing government debt, mainly interest on borrowed money.",
    420.6,
    432.4,
    451.4,
    469.3,
  ],
  [
    "Health",
    "#FF5CA8",
    "Public hospitals, clinics, medicine and healthcare workers.",
    295.4,
    310.4,
    323.9,
    334.3,
  ],
  [
    "Community development",
    "#A78BFA",
    "Housing, municipal services, public transport and neighbourhood infrastructure.",
    291,
    294.3,
    308.9,
    326.8,
  ],
  [
    "Economic development",
    "#2E7BFF",
    "Transport networks, agriculture, industry and support for economic activity.",
    269.1,
    283.9,
    290.6,
    319.1,
  ],
  [
    "Peace and security",
    "#5CE1FF",
    "Police, courts, corrections and national defence.",
    268.2,
    274.6,
    282.3,
    291.2,
  ],
  [
    "General public services",
    "#7DFFB3",
    "Public administration, revenue collection and the institutions that run government.",
    86.5,
    84.4,
    86.2,
    89.1,
  ],
  [
    "Financial asset payments",
    "#F59E0B",
    "Payments for financial assets, such as investments in public entities.",
    21.6,
    10.8,
    9.2,
    11.5,
  ],
  [
    "Contingency reserve",
    "#FB7185",
    "An amount set aside for unforeseen spending needs.",
    0,
    5,
    10.6,
    17,
  ],
] as const;
export function budget(y = 1, plan?: { totals: number[]; values: number[][] }) {
  return categories.map(([name, color, detail, ...original], i) => {
    const values = plan?.values[i] ?? original;
    return {
      name,
      color,
      detail,
      values,
      value: values[y],
      total: (plan?.totals ?? totals)[y],
      fraction: values[y] / (plan?.totals ?? totals)[y],
    };
  });
}
export const revenue = [
  ["Personal income tax", 790619],
  ["VAT", 500587],
  ["Corporate income tax", 345432],
  ["Other taxes", 373702],
] as const;
export const provinces = [
  ["Eastern Cape", 39592],
  ["Free State", 21367],
  ["Gauteng", 283327],
  ["KwaZulu-Natal", 77821],
  ["Limpopo", 30096],
  ["Mpumalanga", 33730],
  ["North West", 27629],
  ["Northern Cape", 10885],
  ["Western Cape", 116984],
] as const;
export const money = (n: number, d = 2) =>
  "R" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
const brackets = [
  [1878600, 666339, 45],
  [887000, 259783, 41],
  [695800, 185215, 39],
  [530200, 125599, 36],
  [383100, 79998, 31],
  [245100, 44118, 26],
  [0, 0, 18],
];
const cents = (x: number) => Math.round(x * 100 + 1e-7) / 100;
export function payroll(gross: number, age = 0, retirement = 0, members = 0, liable = false) {
  if (
    ![gross, retirement, members].every((x) => Number.isFinite(x) && x >= 0) ||
    retirement > gross ||
    !Number.isInteger(members) ||
    ![0, 1, 2].includes(age)
  )
    throw Error("Invalid payroll input");
  const taxable = gross * 12 - Math.min(retirement * 12, gross * 12 * 0.275, 430000);
  const [floor, base, rate] = brackets.find((b) => taxable > b[0]) ?? brackets[6];
  const credit = Math.min(members, 2) * 376 + Math.max(members - 2, 0) * 254;
  const paye = cents(
    Math.max(
      0,
      (base + ((taxable - floor) * rate) / 100 - [17820, 27585, 30834][age]) / 12 - credit,
    ),
  );
  const uif = cents(Math.min(gross * 0.01, 177.12)),
    sdl = liable ? cents((gross - Math.min(retirement, gross * 0.275, 430000 / 12)) * 0.01) : 0;
  return {
    gross,
    taxable,
    rate,
    paye,
    uif,
    sdl,
    net: cents(gross - retirement - paye - uif),
    cost: cents(gross + uif + sdl),
  };
}

// Accept common ZA decimal comma input and pasted amounts with grouping.
export function salaryText(input: string) {
  const v = input.replace(/^R\s*/i, "").replace(/\s/g, "");
  if (!v) return "";
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(v)) return v.replaceAll(",", "");
  if (!/^\d{1,12}([.,]\d{0,2})?$/.test(v)) return null;
  return v.replace(",", ".");
}

// Highlights amounts are in tenths of a billion. Round only once, at the final cent.
export function illustrativeShare(base: number, row: { value: number; total: number }) {
  const cents = Math.round(base * 100),
    part = Math.round(row.value * 10),
    whole = Math.round(row.total * 10);
  if (
    ![cents, part, whole].every(Number.isSafeInteger) ||
    cents < 0 ||
    part < 0 ||
    whole <= 0 ||
    part > whole
  )
    throw new RangeError("Invalid share");
  return Number((2n * BigInt(cents) * BigInt(part) + BigInt(whole)) / (2n * BigInt(whole))) / 100;
}
