# My Tax SA

[Production checklist and agent handoff](docs/ROADMAP.md)

An independent React PWA explaining South African public spending. This is a local engineering preview. Start with the [product charter](docs/PRODUCT.md), [progress and limits](docs/STATUS.md) and [source notes](docs/README.md).

## Run locally

Use Node 24.12+ or 26 and pnpm 12.29.0. Install dependencies from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The development server has hot reloading. Use the production preview for offline and installation tests.

```sh
pnpm test
pnpm build
pnpm preview
```

Open [localhost:4173](http://localhost:4173/) online first. Reload after the service worker is ready. Try Explore spending, Health, Explore details, Ask, My tax and Places. Turn off the network and repeat. Installed iOS storage is separate, so open the installed copy online before relying on it. A phone needs a trusted HTTPS host. Localhost is local to each device.

Core operation uses no accounts, API keys, remote fonts or AI subscriptions. Open the menu in the app and select AI & voices to request optional models. Initial model downloads reach Hugging Face and its file delivery hosts, which receive ordinary HTTP metadata. Matching and speech run locally. The engine and model downloads are large. Only activate them when suitable. Reloading resets the private conversation and deactivates models. Re-select them to use cached files.

## Test and inspect

```sh
node tests/api.mjs
pnpm exec playwright install chromium webkit
node tests/journey.mjs
node tests/evidence.mjs
node tests/layout.mjs
node tests/view.mjs
```

The UI tests require the preview on port 4173. TEST_WEBKIT can override the WebKit binary path. Screenshots go to .test. The optional node tests/ai.mjs network smoke test downloads both model packs and tries them again in offline mode. Inspect the transcript for Enabled and Preview in each pass. Downloading models can consume over 140 MB. No recordings or user questions are sent.

## Local database and imports

Start `pnpm api` alongside the web process. The API opens one embedded PostgreSQL database in `.staging/pgdata` by default. A standard PostgreSQL connection in `DATABASE_URL` switches to the server driver. Keep database credentials on the server. The production preview and Vite development server proxy /api to port 4410. Check [health](http://127.0.0.1:4410/health) and [the reviewed release](http://localhost:4173/api/v1/release). For local containers set DB_PASSWORD and run docker compose up --build. Use one API scheduler per database.

The API checks on startup and every 15 minutes for overdue work. Successful checks are due after seven days. Failures retry after one hour while the process runs. Set AUTO_IMPORT=off for isolated operation. No operating system service is installed. On machines with a private CA trusted by the OS, Node can use NODE_USE_SYSTEM_CA=1.

1. The local release seeds the database. A [Treasury municipal API](https://municipaldata.treasury.gov.za/docs) check validates nine complete annual AUDA responses, covering total expenditure for June 2023, 2024 and 2025 and six indicators for June 2024. The empty 2022 series is excluded. These are fixed reporting windows. Partial coverage in individual series is retained and no missing figure is treated as zero.
2. One JSONB row holds each distinct set of normalised values. Each successful check records hashes of the nine input bodies. The raw downloads are not retained. Reordered rows or different download times do not create new candidates. The API serves only approved versions. The PWA validates and caches the whole response under treasury-v1 and uses the packaged copy if necessary.
3. Stop the local API before using the CLI with embedded storage. Run `pnpm run import` for an immediate check. Use `pnpm run import inspect ID` to examine a candidate and compare amounts and coverage against the previous version by authority and year. Use `pnpm run import approve ID` only after review. Supply the complete 64-character ID. Restart the API. The optional /admin monitor requires ADMIN_PASSWORD and username owner. Keep it on loopback. A normalised version ID differs from the raw hash of the expenditure file.
4. For recovery, back up the database with the API stopped or use standard PostgreSQL backups. Earlier versions remain in finance_versions. Restore a verified backup in isolation before switching over. The bundled baseline remains independently reviewed. The historical municipal-detail.py is a manual fixture tool and must not be used as an automatic publish step.
5. Scheduled imports also check the 2026 Budget Highlights, SARS Tax Statistics, Treasury project table, 2024/25 comparison and June–July 2026 eTenders contracts independently. See [report coverage and review](docs/reports.md). Payroll rules, programme allocations, provincial transfers and older local updates remain curated.

## Interface and checks

React, Vite, Tailwind, adapted shadcn controls with Radix, Phosphor, Motion, Three.js and Workbox power the PWA. Use `pnpm lint`, `pnpm format`, `pnpm e2e` and `node tests/interactions.mjs` for the new checks. The interactions test needs the API running. Read [Apple](docs/apple-review.md), [motion](docs/motion-review.md), [landing and data design](docs/visual-review.md) and [tooling](docs/tools-review.md) notes.

## Design review

With pnpm dev running, open /#playground on the development origin for an isolated stack, category selector, button treatments and Porcelain, Precision and Playful colour studies. This is a starter playground, not the complete design system. The production preview does not expose it. Use tests/view.mjs against the production preview to capture the landing and spending views without sending data externally.


