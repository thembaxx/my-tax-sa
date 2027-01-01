import { normalizeOcds } from "./schemas.mjs";

/**
 * Validate eTenders OCDS export buffers with strict Zod schemas, deduplicate releases
 * by ocid + contract id, normalize placeholders, and keep the newest dated record.
 */
export function contracts(buffers) {
  if (buffers.length !== 2) throw Error("Unexpected contract coverage");
  const rows = [];
  buffers.forEach((bytes, i) => {
    const file = JSON.parse(bytes.toString("utf8"));
    if (
      file.Publisher?.Name !== "National Treasury (South Africa)" ||
      !Array.isArray(file.Releases) ||
      file.Releases.length < [1525, 849][i]
    ) {
      throw Error("Incomplete eTenders export");
    }
    rows.push(...normalizeOcds(file, "2026-0" + (6 + i)));
  });
  rows.sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.ocid.localeCompare(b.ocid) || a.id.localeCompare(b.id),
  );
  if (rows.length < 14 || rows.length > 250) throw Error("Unexpected contract coverage");
  return rows;
}
