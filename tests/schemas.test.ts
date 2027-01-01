import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeOcds,
  parseStatsSaDataset,
  parseVulekamaliDataset,
} from "../apps/workers/schemas.mjs";
import { ingestStatsSa, ingestVulekamali } from "../apps/workers/opendata.mjs";

const row = {
  budget_phase: "2026/27 Main Budget",
  financial_year: "2026/27",
  sphere: "national",
  government: "South Africa",
  department: "Health",
  function: "Health",
  budget_programme: "District Health Services",
  economic_classification: "Compensation of employees",
  amount: 1250.5,
  source_url: "https://vulekamali.gov.za/datasets/2026-27/health",
};

test("vulekamali dataset uses a strict schema and rejects duplicates", () => {
  const parsed = parseVulekamaliDataset({
    financial_year: "2026/27",
    phase: "Main Budget",
    rows: [row, { ...row, amount: 0 }],
  });
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.phase, "Main Budget");
  assert.throws(() =>
    parseVulekamaliDataset({
      financial_year: "2026/27",
      phase: "Main Budget",
      rows: [row, row],
    }),
  );
  assert.throws(() =>
    parseVulekamaliDataset({
      financial_year: "2026/27",
      phase: "Main Budget",
      rows: [{ ...row, unexpected: true }],
    }),
  );
  assert.throws(() =>
    parseVulekamaliDataset({
      financial_year: "2026/27",
      phase: "Main Budget",
      rows: [{ ...row, sphere: "federal" }],
    }),
  );
});

test("eTenders OCDS normalizes placeholders, empty arrays and duplicate releases", () => {
  const release = (id: string, date: string, description: string) => ({
    ocid: "ocds-9t57fa-1",
    id,
    date,
    buyer: { name: " - " },
    tender: { title: "" },
    contracts: [
      {
        id: "c1",
        awardID: "a1",
        description,
        status: " active ",
        value: { amount: 500, currency: "ZAR" },
      },
    ],
    awards: [
      {
        id: "a1",
        value: { amount: 450, currency: "ZAR" },
        suppliers: [{ name: " - " }, { name: "Acme (Pty) Ltd" }],
      },
    ],
  });
  const rows = normalizeOcds(
    {
      Publisher: { Name: "National Treasury (South Africa)" },
      Releases: [
        release("r1", "2026-06-01", " - "),
        release("r2", "2026-06-20", "Supply of beds"),
        release("r3", "2026-06-25", "Supply of beds"),
        { note: "placeholder release without contracts" },
        { ...release("r3", "2026-07-02", "Next month"), ocid: "ocds-9t57fa-1" },
      ],
    },
    "2026-06",
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].release, "r2");
  assert.equal(rows[0].supplier, "Acme (Pty) Ltd");
  assert.equal(rows[0].buyer, "");
  assert.equal(rows[0].description, "Supply of beds");
  assert.equal(rows[0].status, "active");
  assert.equal(rows[0].conflict, true);
  assert.match(rows[0].source, /^https:\/\/data\.etenders\.gov\.za\//);
  assert.throws(() =>
    normalizeOcds(
      {
        Publisher: { Name: "National Treasury (South Africa)" },
        Releases: [release("r1", "2026-06-01", "One"), release("r1", "2026-06-01", "Two")],
      },
      "2026-06",
    ),
  );
  assert.throws(() =>
    normalizeOcds(
      {
        Publisher: { Name: "Other" },
        Releases: [release("r1", "2026-06-01", "One")],
      },
      "2026-06",
    ),
  );
});

test("Stats SA observations validate strictly and workers only fetch https", async () => {
  const observation = {
    geography: "City of Cape Town",
    metric: "Population",
    period: "2024",
    unit: "people",
    value: 4710000,
    source_url: "https://www.statssa.gov.za/?p=123",
  };
  const parsed = parseStatsSaDataset({ release: "P0308", observations: [observation] });
  assert.equal(parsed.observations.length, 1);
  assert.throws(() =>
    parseStatsSaDataset({ release: "P0308", observations: [{ ...observation, extra: 1 }] }),
  );
  const fetchImpl = async () =>
    new Response(JSON.stringify({ release: "P0308", observations: [observation] }), {
      status: 200,
    });
  assert.equal(
    (await ingestStatsSa("https://www.statssa.gov.za/data.json", fetchImpl)).release,
    "P0308",
  );
  assert.equal(
    (
      await ingestVulekamali(
        "https://vulekamali.gov.za/data.json",
        async () =>
          new Response(JSON.stringify({ financial_year: "2026/27", phase: "MTBPS", rows: [row] }), {
            status: 200,
          }),
      )
    ).rows.length,
    1,
  );
  await assert.rejects(ingestVulekamali("http://vulekamali.gov.za/data.json", fetchImpl));
});
