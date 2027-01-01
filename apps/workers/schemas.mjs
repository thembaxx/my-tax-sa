import { z } from "zod";

/** Normalize OCDS placeholder strings (" - ", "N/A", "null") to an empty string. */
export function cleanText(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (!trimmed || trimmed === "-" || /^(?:n\/a|null|none|not applicable)$/i.test(trimmed))
    return "";
  return /[\p{L}\d]/u.test(trimmed) ? trimmed : "";
}

const amountSchema = z
  .object({
    amount: z.number().finite().nullable().optional(),
    currency: z.string().nullable().optional(),
  })
  .passthrough();

const supplierSchema = z
  .object({ id: z.string().optional(), name: z.string().optional() })
  .passthrough();

const ocdsReleaseSchema = z
  .object({
    ocid: z.string().regex(/^ocds-9t57fa-[\w-]+$/, "ocid must use the eTenders prefix"),
    id: z.string().min(1),
    date: z.string().refine((value) => Number.isFinite(Date.parse(value)), "invalid date"),
    buyer: z.object({ name: z.string().optional() }).passthrough().optional(),
    tender: z.object({ title: z.string().optional() }).passthrough().optional(),
    contracts: z
      .array(
        z
          .object({
            id: z.string(),
            awardID: z.string().optional(),
            title: z.string().optional(),
            description: z.string().optional(),
            status: z.string().optional(),
            value: amountSchema.optional(),
          })
          .passthrough(),
      )
      .optional()
      .default([]),
    awards: z
      .array(
        z
          .object({
            id: z.string(),
            value: amountSchema.optional(),
            suppliers: z.array(supplierSchema).optional().default([]),
          })
          .passthrough(),
      )
      .optional()
      .default([]),
  })
  .passthrough();

/** eTenders OCDS release package (ocds-9t57fa). Releases without contracts are skipped. */
export const ocdsPackageSchema = z
  .object({
    Publisher: z.object({ Name: z.string().min(1) }).passthrough(),
    Releases: z.array(z.unknown()).min(1),
  })
  .passthrough();

/**
 * Validate an eTenders package, then normalize placeholders, empty arrays and duplicate
 * releases (same ocid + contract id keeps the newest dated record) with a source link.
 */
export function normalizeOcds(input, month) {
  const parsed = ocdsPackageSchema.parse(input);
  if (parsed.Publisher.Name !== "National Treasury (South Africa)") {
    throw Error("Incomplete eTenders export");
  }
  if (!month || !/^\d{4}-\d{2}$/.test(month)) throw Error("Missing release month");
  const records = new Map();
  for (const raw of parsed.Releases) {
    const candidate = raw;
    if (!candidate || !Array.isArray(candidate.contracts) || !candidate.contracts.length) continue;
    const release = ocdsReleaseSchema.parse(candidate);
    if (!release.date.startsWith(month + "-")) continue;
    const awards = release.awards ?? [];
    for (const contract of release.contracts ?? []) {
      const award = awards.find(
        (item) => cleanText(contract.awardID) && item.id === contract.awardID,
      );
      const suppliers = [
        ...new Set(
          (award?.suppliers ?? [])
            .map((supplier) => cleanText(supplier.name ?? supplier.Name))
            .filter(Boolean),
        ),
      ];
      const value = contract.value ?? {};
      const amount =
        value.currency === "ZAR" && Number.isFinite(value.amount) && value.amount > 1
          ? value.amount
          : 0;
      const record = {
        month,
        ocid: release.ocid,
        release: release.id,
        date: release.date,
        id: cleanText(contract.id),
        buyer: cleanText(release.buyer?.name),
        description:
          cleanText(contract.description) ||
          cleanText(release.tender?.title) ||
          cleanText(contract.title),
        supplier: suppliers.join(", "),
        status: cleanText(contract.status),
        amount,
        conflict:
          !!award?.value && (award.value.currency !== "ZAR" || award.value.amount !== value.amount),
        source: `https://data.etenders.gov.za/ocds/release/${release.ocid}/${release.id}`,
      };
      if (!record.id) throw Error("Missing contract ID");
      const key = release.ocid + "/" + record.id;
      const old = records.get(key);
      const core = (item) =>
        JSON.stringify({
          ocid: item.ocid,
          id: item.id,
          buyer: item.buyer,
          description: item.description,
          supplier: item.supplier,
          status: item.status,
          amount: item.amount,
          conflict: item.conflict,
        });
      if (old && core(old) === core(record)) continue;
      if (old && Date.parse(old.date) === Date.parse(record.date)) {
        throw Error("Conflicting contract releases");
      }
      if (!old || Date.parse(old.date) < Date.parse(record.date)) records.set(key, record);
    }
  }
  return [...records.values()].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.ocid.localeCompare(b.ocid) || a.id.localeCompare(b.id),
  );
}

/** vulekamali dataset row (budget explorer style long format). */
export const vulekamaliRowSchema = z
  .object({
    budget_phase: z.string().min(1),
    financial_year: z.string().regex(/^\d{4}\/\d{2}$/),
    sphere: z.enum(["national", "provincial", "local"]),
    government: z.string().min(1),
    department: z.string().min(1),
    function: z.string().min(1),
    budget_programme: z.string().min(1),
    economic_classification: z.string().min(1),
    amount: z.number().finite().min(0),
    source_url: z.url(),
  })
  .strict();

export const vulekamaliDatasetSchema = z
  .object({
    financial_year: z.string().regex(/^\d{4}\/\d{2}$/),
    phase: z.enum(["Main Budget", "Adjustments Budget", "MTBPS"]),
    rows: z.array(vulekamaliRowSchema).min(1),
  })
  .strict();

export function parseVulekamaliDataset(input) {
  const dataset = vulekamaliDatasetSchema.parse(input);
  const seen = new Set();
  const rows = dataset.rows.filter((row) => {
    if (row.financial_year !== dataset.financial_year) {
      throw Error("vulekamali row outside dataset financial year");
    }
    if (!(row.amount > 0)) return false;
    const key = [
      row.sphere,
      row.government,
      row.department,
      row.function,
      row.budget_programme,
      row.economic_classification,
    ].join("|");
    if (seen.has(key)) throw Error("Duplicate vulekamali row " + key);
    seen.add(key);
    return true;
  });
  return { financialYear: dataset.financial_year, phase: dataset.phase, rows };
}

/** Stats SA macro / municipal observation. */
export const statsSaObservationSchema = z
  .object({
    geography: z.string().min(2),
    metric: z.string().min(1),
    period: z.string().min(4),
    unit: z.string().min(1),
    value: z.number().finite(),
    source_url: z.url(),
  })
  .strict();

export const statsSaDatasetSchema = z
  .object({
    release: z.string().min(1),
    observations: z.array(statsSaObservationSchema).min(1),
  })
  .strict();

export function parseStatsSaDataset(input) {
  const dataset = statsSaDatasetSchema.parse(input);
  return {
    release: dataset.release,
    observations: dataset.observations.filter((row) => row.value !== null),
  };
}
