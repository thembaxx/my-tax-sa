import { parseStatsSaDataset, parseVulekamaliDataset } from "./schemas.mjs";

/**
 * Server-only ingestion helpers. Government portals are fetched by the worker,
 * validated with strict Zod schemas, and stored before the client ever reads them.
 */
export const SOURCES = {
  vulekamali: "https://vulekamali.gov.za/",
  etenders: "https://data.etenders.gov.za/",
  statsSa: "https://www.statssa.gov.za/",
};

export async function fetchJson(url, fetchImpl = fetch) {
  if (!url.startsWith("https://")) throw Error("Sources must use https");
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw Error("Source unavailable " + response.status);
  const text = await response.text();
  if (text.length > 40_000_000) throw Error("Source too large");
  return JSON.parse(text);
}

export async function ingestVulekamali(url, fetchImpl = fetch) {
  return parseVulekamaliDataset(await fetchJson(url, fetchImpl));
}

export async function ingestStatsSa(url, fetchImpl = fetch) {
  return parseStatsSaDataset(await fetchJson(url, fetchImpl));
}
