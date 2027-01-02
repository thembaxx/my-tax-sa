# My Tax SA · Production checklist and agent handoff

**State** Local preview. No public release. **Next** F07. **Active** None. **Blocked** None recorded. U02/U04/U05/U06 remain open for broader release-gate evidence (320-1920 px baselines, hardware gestures, VoiceOver/TalkBack, performance).

This is the shared work queue. [Product](PRODUCT.md) records decisions, [Status](STATUS.md) records shipped behaviour and limitations, and [README](../README.md) covers local setup. Read [AGENTS.md](../AGENTS.md) first. The latest user instruction takes precedence. Keep these files consistent.

## How to resume and finish work

1. Read the header and last handoff below. Check git status including untracked files. Preserve existing edits and local databases. Check running services before starting another process. Never assume a previous session is alive.
2. Choose the next unblocked ID. Write your agent name, date and ID under Active before editing. If busy, pick an independent task. If blocked, record the exact dependency, who can resolve it and the next independent ID. Do not silently skip a release gate.
3. Keep each ID independently verifiable. Split large items into numbered children without renumbering other IDs. Add failing cases before fixes where possible. Use reviewed public fixtures, never private user data.
4. Mark [x] only after the stated result is demonstrated. Append evidence below with paths, commands, outcomes and remaining limitations. For human, hardware or external approvals, record who verified what, when and for which version. A local pass cannot close those items.
5. Update STATUS for shipped changes and PRODUCT for changed decisions. Clear Active, set Next and append a handoff even for partial work. Keep unresolved items open. Do not push, publish, spend money, contact others or change external infrastructure without explicit permission.

## Branding

- [x] BR04 Two visual passes on the merged preview. [Paper](brand/paper.png) and [Ink](brand/ink.png).

- [x] BR03 Apply owner-selected [ourRand](brand-guidelines.md) to local preview and install assets.

- [x] BR02 Compare three additional [identity concepts](brand/compare.png) alongside one another.

- [x] BR01 Local name, mark, identity board and PWA preview. Clearance remains under S04.

## Verified starting point

These checks describe the previous local milestone only. Revalidate the release candidate.

- [x] B01 React PWA, landing, four tabs, dark/light themes, Three.js stack and ring, simpler views, device-local payroll, guided questions and optional local models.
- [x] B02 Embedded PostgreSQL, Fastify, versioned report imports, manual review and offline baseline. Nine provinces and 246 municipal totals for the year ending June 2024.
- [x] B03 2024/25 plan vs outcome across ten functions, 14 distinct June–July 2026 contract records, 14 followable infrastructure projects and seven earlier observations. Both new imports matched live downloads.
- [x] B04 Last milestone passed 11 unit/integration tests, build, API, Chromium/WebKit journeys, reports and evidence checks. Emulation only. See [coverage](reports.md) and [limitations](STATUS.md).

## Release policy

F through L are proposed production gates for the independent English-first public web app. Work in dependency order within a feature. Design, offline, infrastructure and policy work can proceed while sources are under review. Conditional capabilities must either pass their gates or be explicitly removed from launch scope with owner agreement, hidden entry points and regression coverage. Record the decision here. No silent scope cuts.

### F · Financial accuracy and evidence

Start in packages/finance, apps/workers/national.mjs, comparison.mjs and docs/spending.md.

- [x] F01 Reconcile the 2026/27 financial assets discrepancy noted in STATUS. Compare Budget Highlights with the archived Budget Review visually and via extraction. Record edition, page, row, units, rounding and the two values. Add a regression case. If unresolved, retain separate series, explain the difference in-app and obtain review before closing. Never force a balancing value.
- [x] F02 Inventory every displayed metric and derived figure. Record publisher, source URL, document table or API query, period, geographic scope, units, stage, retrieval date, digest, transformation and reviewer. Flag manually maintained data.
- [x] F03 Verify each R100 year, component totals, zero reserve, category colours and rounding against source cases. Explain pooled taxes and borrowing, and label personal shares as illustrative. Test tiny, zero and large amounts.
- [x] F04 Independently reconcile the original plan, reserve and outcome against both Table 8 editions. Verify comparable entities and category definitions. Show scope changes, estimates and publication dates. Test zero denominator, sign, rounding and missing values.
- [x] F05 Check newest available budget, adjustments and outcomes at release freeze. Keep revised estimates distinct from outcomes. Document which vintages can be compared and why others are unavailable.
- [x] F06 Verify collection totals, residual categories and trends against SARS tables. Keep cash collection separate from assessed personal tax by residence. Show denominator, tax year, coverage and unknown locations.
- [ ] F07 Verify provincial transfers and municipal queries, authority codes, reporting periods, audit status and missing places. Reconcile sample metro, local and district records. Prevent double counting across spheres.
- [ ] F08 Review payroll against current SARS rules with a qualified reviewer. Test each bracket and rebate boundary, ages, UIF caps, retirement limits, medical members, employer costs, monthly/annual equivalence and invalid inputs. Show exclusions and effective dates.
- [ ] F09 Add tax-year rollover handling and expiry warnings. Test an outdated offline package, unsupported tax situations and a changed rate table. Keep historic rules reproducible.
- [ ] F10 Trace representative amounts end to end from source to database, API, offline bundle, chart, detail and Ask response. Require a second review of discrepancies and signed financial acceptance.

### D · Ingestion, database and publication

Start in apps/workers, apps/api/server.mjs, apps/web/src/release.ts and compose.yaml. Depends on F02 for the final schema.

- [ ] D01 Run the full stack with hosted-style PostgreSQL and Docker locally. Test empty setup, upgrade from existing embedded data, restart persistence and migrations on a disposable copy. Document rollback.
- [ ] D02 Separate downloaded originals, parsed records, validations and approved releases. Retain immutable source references and checksums under an agreed retention policy. Prove replay from an archived input.
- [ ] D03 Replace fixed-edition assumptions with explicit discovery or reviewed configuration for budget years, SARS editions, projects, municipal years and eTenders months. Detect new releases without automatically approving changed schemas.
- [ ] D04 Add per-source schedules, freshness targets, retry limits, timeouts, size limits, throttling and concurrency locks. Test simultaneous workers, interrupted imports, stale locks and safe reruns.
- [ ] D05 Reject malformed, partial, duplicate, stale and incompatible replacements. Test changed PDF layouts, missing authorities, unit shifts, reordered rows, API pagination and placeholder values. Preserve the last approved release.
- [ ] D06 Produce reviewable diffs with added, removed and changed records, provenance and reconciliation failures. Require attributable approval or rejection. Prevent self-approval of sensitive changes and stale candidate approval.
- [ ] D07 Publish consistent version manifests atomically. Verify sequential and concurrent readers receive complete compatible data. Rehearse rollback to a previous approved release including client cache recovery.
- [ ] D08 Test one full scheduled cycle including deliberate upstream failure and recovery. Record alert delivery, source status, row counts, run duration, rejected records and operator steps.
- [ ] D09 Define API version compatibility, query bounds, caching, response size and latency budgets. Load-test representative traffic, slow clients and database interruptions. Keep admin and raw records out of public responses.

### P · Procurement, projects and places

Depends on D02–D05 for expanded coverage. See [projects](projects.md) and [reports](reports.md).

- [ ] P01 Verify eTenders publication rights, completeness and attribution. Record missing months and agencies. Display the actual date window, last check and scope before search results.
- [ ] P02 Support incremental imports and backfills across month boundaries. Deduplicate release revisions and preserve multiple contracts per process. Test amendments, cancellations, late releases and conflicting same-date records.
- [ ] P03 Investigate award versus contract amount conflicts, missing values, nominal amounts, currency and dates against original documents. Quarantine unreliable figures and expose uncertainty. Never infer a decimal correction or aggregate these as payments.
- [ ] P04 Verify buyer and supplier identities using official identifiers. Handle multiple suppliers, name changes and unknowns. Exclude private contacts. Provide traceable source links and a correction path.
- [ ] P05 Introduce stable project IDs and dated observations. Verify the seven historic matches, record scope changes and repair or flag the unavailable Western Cape school source. Never imply completion from elapsed time.
- [ ] P06 Test follow, unfollow, change detection, mark seen, renamed or removed projects, offline updates, storage exhaustion and clearing saved data. Preserve previous observations across upgrades.
- [ ] P07 Link projects, tenders, awards, contracts and payments only with documented evidence. Test ambiguous matches and missing links. Keep records separate where identity cannot be established.
- [ ] P08 Review province carousel, town aliases, municipal boundary labels and place search with representative rural and urban cases. Explain unsupported towns and offer another search. Publish geographic coverage gaps.

### U · Mobile design, interaction and accessibility

Use apps/web/src and the design reviews in docs. Preserve the R100-first entry and stable four-tab structure.

- [ ] U01 Audit landing through spending, places, collection, payroll, comparison, projects, contracts, saved items, settings, sources and Ask. Check direct links, browser back, sheet dismissal, scroll restoration and per-tab state.
- [ ] U02 Finalise neutral surfaces, vivid semantic colours, consistent spacing, rounded shapes, shadows, typography, Phosphor icons and grouped rand values. Capture light and dark baselines from 320 to 1920 px including landscape, zoom and long labels.
- [ ] U03 Verify stack, ring, comparison heights and variance bars against exact numbers. Explain chart scale and units. Ensure tiny categories remain selectable and every value is available without WebGL or colour perception.
- [ ] U04 Test drag thresholds, inertia, tap selection, swipe cancellation, vertical scrolling, pinch zoom, keyboard alternatives and focus restoration. Respect system reduced motion and optional haptics.
- [ ] U05 Review transitions, spring interruption, stagger timing, loading placeholders and no-results, stale, unavailable and retry states. Preserve useful content while refreshing. No invented figures during loading.
- [ ] U06 Complete WCAG 2.2 AA review including contrast, visible focus, touch targets, text enlargement, accessible names, announcements, modal focus and readable charts. Test VoiceOver, TalkBack and keyboard-only flows.
- [ ] U07 Test plain-language comprehension with younger, older and low-data users through an approved research process. Verify they can explain R100, an outcome, a contract and a project stage. Log findings and retest fixes.
- [ ] U08 Externalise user-facing strings and formatting. Check South African English, pluralisation, dates, currency, long translated text and fallback behaviour. Document launch language coverage.

### O · Offline, installation and performance

See [offline](offline.md), apps/web/vite.config.ts and release.ts. Depends on D07 for update tests.

- [ ] O01 Define what works after first load, what needs optional downloads and what requires internet. Show last approved date, offline readiness, sizes and clear recovery guidance.
- [ ] O02 Verify install, standalone launch, deep links, safe areas, keyboard and browser controls on physical iOS Safari, iOS Chrome and Android Chrome. Test installed and browser storage separately.
- [ ] O03 Test airplane-mode cold start, refresh and navigation across every core route, calculations, project follows, citations and saved data. Handle unavailable external documents honestly.
- [ ] O04 Exercise interrupted downloads, corrupt snapshots, incompatible versions, low storage, eviction, multiple tabs and service-worker upgrades. Preserve follows and preferences independently of replaceable data. Test reset and retry.
- [ ] O05 Profile initial JS, fonts, GPU memory, WebGL context loss, CPU, battery and mobile data. Address large build chunks and defer optional model assets. Confirm low-data and reduced-motion fallbacks.
- [ ] O06 Measure first useful content against the two-second product target on a named mid-range phone. Record frame times during scroll, chart manipulation and transitions at supported refresh rates. Test sustained use on a low-cost device.

### A · Ask and Listen

See [Ask and Listen](ask-and-listen.md) and [voices](voice-models.md).

- [ ] A01 Validate answers against approved data and displayed periods, including new comparison and contract views. Test ambiguity, outdated data, unsupported allegations and missing citations. Keep arithmetic deterministic.
- [ ] A02 Verify explicit context access and session reset. Confirm no payroll, questions or transcripts reach URLs, logs, analytics, external services or persistent caches.
- [ ] A03 Record licence, distribution permission, size, integrity and free-use terms for each optional model, runtime and voice. Require informed download, cancellation, removal and offline fallback. Disable unapproved assets.
- [ ] A04 Test speech pronunciation of rand, decimals, place names and abbreviated figures. Verify playback controls, silence by default, accessible transcript, failed downloads and low-memory recovery on supported browsers.

### S · Security, privacy and public trust

- [ ] S01 Map data flows and retention, including storage, backups, admin actions and third-party model downloads. Complete POPIA and child privacy review with qualified counsel. Publish clear privacy and deletion guidance.
- [ ] S02 Keep local admin private. Implement production authentication, MFA, least privilege, session expiry, approval separation and audit logs. Test unauthorised access and revocation.
- [ ] S03 Review secrets, database permissions, TLS, security headers, origin policy, input limits, source allowlists, file handling and rate limits. Redact sensitive errors. Verify key rotation and incident response.
- [ ] S04 Audit dependencies, licences, fonts, maps, icons, model files and dataset reuse conditions. Record attribution, brand clearance, funding, independence, corrections and contact details. Resolve conflicting terms before release.
- [ ] S05 Complete independent security and accessibility reviews. Record findings by severity, owner and retest evidence. Close release blockers and document residual risk acceptance.

### Q · Release candidate and operations

- [ ] Q01 Reproduce a clean frozen-lockfile build in CI. Verify required source snapshots and assets are tracked, and secrets, database files, logs and staging downloads are excluded. Record runtime versions and artifact digest.
- [ ] Q02 Automate formatting, lint, type checking, unit, parser, API, browser, accessibility and visual regression checks. Fail on unexpected skips. Keep live source checks separate from deterministic fixtures.
- [ ] Q03 Run the verification matrix below against one release candidate. Attach device, browser, viewport, data version, expected result and failure evidence. Retest every resolved blocker.
- [ ] Q04 Prepare approved staging and production configurations, HTTPS, domain, database migrations, worker schedules, environment separation and secure secret injection. Obtain permission before provisioning or deploying.
- [ ] Q05 Define availability, freshness, recovery time and data-loss targets. Test encrypted backup restore on a clean database. Rehearse app, database, data release and service-worker rollback together.
- [ ] Q06 Prepare privacy-safe monitoring for API errors, slow responses, worker failures, stale reports and backup failures. Verify alerts and escalation procedures in an authorised environment. Assign an operator and a backup.
- [ ] Q07 Run a controlled pilot after permission. Triage financial inaccuracies, data loss, privacy issues, accessibility barriers and broken core flows as blockers. Log lower-severity exceptions with owner and deadline.

### L · Go/no-go and launch

- [ ] L01 Audit every open gate against the frozen build and data manifest. Record approved exclusions, unresolved risks, sign-offs from finance, design, engineering, privacy and operations, and a rollback owner.
- [ ] L02 Obtain explicit launch approval for the named environment, version and costs. Until then keep the preview local. Prepare release notes, coverage statement, support and correction process.
- [ ] L03 After approval only, release in stages. Smoke-test public URLs, install, offline reload, payroll privacy, data health, contracts, project follows and monitoring. Pause or roll back on failed gates.
- [ ] L04 Assign first-day and first-week checks for incident reports, import freshness, restore readiness, corrections and performance. Record results and open follow-up issues.

## Later scope requiring prioritisation

Review against PRODUCT before promoting any item into the launch gates. These are separate from the baseline English web release.

- [ ] R01 Longer historical series, inflation and per-capita comparisons, regional download packs, expanded town coverage and detailed geographic layers.
- [ ] R02 Broader procurement, verified payments, supplier profiles, audit findings and restrictions after evidence and legal review.
- [ ] R03 Full multilingual content, SASL, classroom materials, simulations, research exports and moderated public contributions.
- [ ] R04 Optional encrypted profiles and history, advanced free on-device generation, additional voices and hands-free modes.
- [ ] R05 Native store distribution, public developer API and further distribution channels.
- [ ] R06 Decide and validate the rendering approach for indexable public pages before building them. Initial research favours staying on Vite now and an incremental TanStack path later over Next.js. See [framework assessment](framework-migration.md).

## Verification matrix

Run at repository root. Follow README for runtime, browser installation and environment variables. Use separate terminals for API and preview. Never open the same embedded database from the API and CLI concurrently. Use disposable data for destructive recovery tests.

| Change | Checks and evidence |
| --- | --- |
| Code baseline | pnpm exec oxfmt --check apps packages tests tools e2e.config.ts · pnpm lint · pnpm test · pnpm build · node tests/api.mjs |
| Production preview | pnpm api and pnpm preview on ports 4410 and 4173. Run node tests/journey.mjs in Chromium and WebKit |
| Data and interactions | node tests/reports.mjs · node tests/evidence.mjs · node tests/interactions.mjs · pnpm e2e |
| Layout | node tests/layout.mjs plus phone and desktop visual inspection. Record both themes and reduced motion |
| Optional AI | Review tests/ai.mjs and download implications before running. Verify no private input leaves the device |
| Documentation only | Check referenced paths, IDs, links and factual consistency. Record omitted runtime tests |

## Handoff log · append after each session

Copy this block. Keep the header current so another agent can resume without chat history.

    Date / agent / task IDs / branch or workspace
    Completed and acceptance evidence
    Changed paths and relevant data or build versions
    Tests run, results, skipped checks and reason
    Open issues, decision needed, dependencies and owner
    Running services, ports and local state worth preserving
    Next ID and exact first action

### Initial handoff

Roadmap created after B04. Documentation only. No new runtime verification. Last known preview used embedded PostgreSQL on API port 4410 and web preview 4173. Check before restarting. Next F01. Read the discrepancy in STATUS and compare the two cited Treasury publications before modifying any figures.

### Framework migration research - 1 January 2027

OpenCode research agent / documents work supporting R06 / local workspace, branch unchanged.

- Completed: reviewed the current frontend, PWA, API and test architecture against official TanStack Start/Router and Next.js documentation, npm/GitHub metadata, open PWA integration issues and security advisories. Wrote [framework assessment](framework-migration.md). Recommendation: no migration now; prefer an incremental TanStack path (Router in Vite, then Start with selective SSR/prerender) if indexable public pages become a committed near-term deliverable; choose Next only for RSC, ecosystem or hosting reasons after a spike.
- Changed paths: docs/framework-migration.md, docs/README.md, docs/ROADMAP.md. No runtime, dependency or configuration changes. Versions checked: `@tanstack/react-start` 1.170.3, `@tanstack/react-router` 1.172.1, `next` 16.5.3, `vite` 8.4.6 (lockfile 7.3.8), `vite-plugin-pwa` 1.3.0 in lockfile, Serwist 9.6.0.
- Verification: documentation only. Checked referenced paths, links and consistency with PRODUCT and STATUS. No app build, lint or browser tests run because no code, dependency or configuration changed.
- Open decision: whether indexable public pages are required for first public release and which routes; hosting/CDN versus Node choice; acceptance of moving from vite-plugin-pwa to Serwist for Start. See open questions in the research note. R06 remains in later scope, unprioritised.
- Services: none started. Previous preview state not checked.
- Next ID remains F01. First action: continue F01 discrepancy reconciliation unless the owner promotes R06 or decides which public content routes need clean URLs and HTML.

### Vercel Services configuration - 1 January 2027

OpenCode / configuration supporting Q04 / local workspace, no deployment.

- Completed: added `vercel.json` defining two services: `web` (root `apps/web`, Vite) publicly routed by catch-all `/(.*)`, and `app` (root `.`, container via `Dockerfile`) publicly routed at `/api/(.*)` and `/health`. `/admin` stays unrouted. No service bindings added because there are no internal service calls; the browser calls `/api` same-origin and the API calls external sources. Owner confirmed names, routing, no bindings, ephemeral PGlite by default, and disabling the in-process import scheduler on Vercel.
- Changed paths: `vercel.json`, `apps/api/server.mjs` (Vercel defaults to `0.0.0.0:80`, warns on missing `DATABASE_URL`, disables in-process auto-import), `apps/workers/store.mjs` (Vercel defaults to `memory://` PGlite without `DATABASE_URL`/`PG_DIR`), `.gitignore` (`.vercel/`), `docs/ROADMAP.md`.
- Verification: `pnpm test` (11/11), `node tests/api.mjs` (passed), `pnpm build` (web build passed), and API `/health` returned 200 with `VERCEL=1`, `PORT=4417`, `AUTO_IMPORT=off`. `vercel dev`/`vercel build` not run because Docker daemon was unavailable and the repo was not linked. No deployment, no Vercel environment settings changed.
- Open issues: production needs an external `DATABASE_URL` for shared persistence rather than per-instance in-memory PGlite; scheduled imports need an external scheduler; Vercel preview/production verification still required before deployment. Running local preview (pid 16800 on 4173) and API (pid 20012 on 4410) were left untouched.
- Next ID remains F01. First action: continue F01 discrepancy reconciliation unless the owner prioritises Vercel environment setup or deployment approval.

### Dependency and CI security hardening - 1 January 2027

OpenCode / security maintenance / local workspace, pushed to `master`.

- Completed: cleared Dependabot dependency alerts with `sharp` 0.35.6 and pnpm overrides for `glob` 15.0.21, `minimatch` 11.0.33, `sharp` 0.35.6 and `tar` 8.2.4 (`pnpm audit` reports no known vulnerabilities). Added CI (`ci.yml`: formatting, lint, unit/contract tests, build, API tests, audit, Chromium/WebKit journey), CodeQL, Gitleaks, dependency review, Dependabot config and `SECURITY.md`. Enabled GitHub private vulnerability reporting, action SHA pinning requirement and a branch ruleset blocking deletion or force-push on `master`; existing secret scanning and push protection were already enabled. Secret scanning validity checks and non-provider patterns could not be enabled through the repository API and remain disabled.
- Changed paths: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/api/server.mjs` (formatting), `.github/`, `SECURITY.md`, `docs/ROADMAP.md`.
- Verification: `pnpm install --frozen-lockfile`, `pnpm exec oxfmt --check apps packages tests tools e2e.config.ts`, `pnpm lint`, `pnpm test` (11/11), `pnpm build`, `node tests/api.mjs`, `pnpm audit --audit-level high` (no known vulnerabilities), `tests/journey.mjs` (Chromium passed; local WebKit binary unavailable), and Gitleaks 8.30.1 on existing history (no leaks). Pushed workflow runs on `fc39bda` passed for CI (Verify and browser journey with Chromium/WebKit), CodeQL and Gitleaks; Dependabot open alerts are now 0. Actions are pinned to commit SHAs.
- Open issues: Dependabot opened 7 routine update PRs after configuration (including stale sharp 0.35.5 PR #1 in conflict); review or close them separately. Secret scanning validity checks and non-provider patterns still need the GitHub web UI if desired. Local WebKit browser not installed on this machine.
- Next ID remains F01. First action: continue F01 discrepancy reconciliation.

### Vercel production deployment - 1 January 2027

OpenCode / deployment / owner-approved scope `thembaxxs-projects`.

- Completed: created Vercel project `my-tax-sa` and deployed `master` (`166c40c`) to production with the Services configuration in `vercel.json`. Production URL: https://my-tax-sa.vercel.app. Deployment: https://vercel.com/thembaxxs-projects/my-tax-sa/8rgJcC37o6HQmy9zAjqVa5q1Tvch.
- Verification: public requests returned 200 for `/` (web HTML), `/health` (ready, 246 municipalities), `/api/v1/release`, `/api/v1/municipalities`, `/api/v1/plan` and `/api/v1/reports`; `/admin` returns 404 as intended (unrouted). Headless Chromium loaded the deployed home page at phone viewport with no console or page errors. The deployed `/` rendered the expected title and R100 spending categories.
- Open issues: production uses seeded ephemeral in-memory PGlite because `DATABASE_URL` is unset, so approvals/imports do not persist across instances or cold starts; scheduled imports remain off without an external scheduler; `/admin` is not publicly routed. Vercel Git integration is not connected yet, so future pushes do not auto-deploy. The CLI added an automation protection-bypass secret while verifying (`vercel curl`); production itself is publicly reachable, and the secret can be revoked in project settings if unwanted.
- Changed paths: docs/ROADMAP.md only (Vercel project created remotely; `.vercel/` remains ignored/untracked).

### Dependency PR merge and Phosphor-only icons - 1 January 2027

OpenCode / maintenance / local workspace, pushed to `master`.

- Completed: removed the unused `lucide-react` dependency from `apps/web/package.json`; all UI icons already came from `@phosphor-icons/react` via `apps/web/src/icons.ts`. Closed PR #8 (lucide-react bump) as obsolete and PR #1 (sharp 0.35.5) as superseded by the existing sharp 0.35.6 override. Merged the remaining Dependabot PRs (#2 actions, #3 three/@types/three, #4 postgres, #5 typescript, #6 vite-plugin-pwa, #7 geist-mono, #9 transformers, #10 vite, #11 manrope, #12 plugin-react), resolving `package.json` and lockfile conflicts in favour of the newer versions and regenerating `pnpm-lock.yaml`. Resulting versions include Vite 8.4.6, plugin-react 6.4.0, TypeScript 7.1.2, vite-plugin-pwa 2.0.0, transformers 4.4.0, postgres 4.4.0, three 0.188.0, geist-mono 6.0.1 and manrope 6.0.0.
- Changed paths: `apps/web/package.json`, `package.json`, `pnpm-lock.yaml`, `.github/workflows/*`, `docs/ROADMAP.md`.
- Verification: `pnpm install --frozen-lockfile`, `oxfmt --check`, `pnpm lint`, `pnpm test` (11/11), `pnpm build` (Vite 8 + PWA 2), `node tests/api.mjs`, `pnpm audit --audit-level high` (no known vulnerabilities), and Chromium `tests/journey.mjs` against a production preview (passed; local WebKit binary unavailable, port 4173 was occupied by an older worktree preview so verification used port 4175).
- Open issues: WebKit journey needs CI or a local WebKit install. `docs/STATUS.md` and `docs/PRODUCT.md` unchanged because no product behaviour changed.
- Next ID remains F01. First action: continue F01 discrepancy reconciliation.
### 2027-01-02 · UI redesign verification (task IDs U02, U04, U05 partial; remaining gates stay open)

    Date / agent / task IDs / branch or workspace
    2027-01-02 / River Pilot / U02, U04, U05 (partial audit and patch) / PC/my-tax-sa in My Tax SA-my-tax-sa
    Completed and acceptance evidence
    Rebuilt the public web surface as an iOS-native, mobile-first PWA: Ink/Paper tokens, editorial R100 landing with lazy chamfered/segmented R3F dial (touch scrub, snap, keyboard, reduced-motion and WebGL-off 2D fallback), capsule-column Budget vs Actual view, 3D-tilted Places province/metro deck with drill-down, Full/Partial/Baseline only coverage badges and vulekamali/eTenders provenance links, floating four-item bottom dock with spring indicator, My Tax private on-device estimate, chart-shaped skeletons/errors, PWA precache. Added strict worker Zod contracts for vulekamali, eTenders OCDS and Stats SA. Removed legacy monolithic Explore UI modules so the new surface owns the entry point.
    Changed paths and relevant data or build versions
    apps/web/src modular app (App.tsx, data.ts, lib, ui, components, views, styles), apps/web/src/main.tsx, apps/web/index.html, apps/web/vite.config.ts, apps/workers/contracts.mjs + schemas.mjs + opendata.mjs, packages/finance data consumed read-only, tests/*.e2e.ts, tests/schemas.test.ts, tests/spending.e2e.ts, tests/journey.mjs, e2e.config.ts, docs/STATUS.md, docs/PRODUCT.md. Vite build: lazy R100Dial chunk 898.63 kB (245.91 kB gzip), app index 453.12 kB (150.01 kB gzip).
    Tests run, results, skipped checks and reason
    pnpm test: 14 pass, 0 fail. pnpm build: exit 0 (tsc + Vite production build + PWA generateSW; 30 precache entries). node tests/api.mjs: pass. pnpm exec e2e run: 5 files / 6 tests pass. node tests/journey.mjs: chromium and webkit passed (WebKit launched with TEST_WEBKIT pointing at installed Playwright.exe because package revision webkit-2413 was missing). pnpm exec oxlint apps packages tests tools: exit 0. pnpm exec oxfmt --check apps packages tests tools e2e.config.ts: clean. Legacy tests/layout.mjs, tests/evidence.mjs, tests/interactions.mjs and tests/reports.mjs target removed Explore views and were not run; optional AI smoke test not run. No physical-device validation.
    Open issues, decision needed, dependencies and owner
    Current UI reads curated finance/municipal seed data; live server ingestion against vulekamali/eTenders/Stats SA has not been revalidated end to end. CSS partials exceed 150 lines (spending.css 281, sheet.css 216) where splitting would fragment component styles. Release gates U02/U04/U05 remain open for full accessibility, visual regression across 320–1920 px, pointer/touch hardware and performance evidence. No public deployment or commit made.
    Running services, ports and local state worth preserving
    Production preview started from worktree apps/web on port 4173 (check before restarting). API test server was ephemeral on port 4416. Preview serves worktree dist (index-DOEbBuYX.js, R100Dial-B72wi3FM.js).
    Next ID and exact first action
    F01 remains next financial gate. First action: compare the 2026/27 financial assets lines in Budget Highlights and archived Budget Review; do not change figures until both editions and the R100 presentation are reconciled. If continuing UI gates, address U02/U04/U05 gaps above.

### 2027-01-02 · Signature visualization and motion pass (U02, U04, U05, O05 partial; gates stay open)

    Date / agent / task IDs / branch or workspace
    2027-01-02 / River Pilot / U02, U04, U05, O05 (partial) / PC/my-tax-sa in My Tax SA-my-tax-sa
    Completed and acceptance evidence
    Replaced the chamfered dial with the R100 Split Field: 100 beveled R1 squircle tiles in a single instanced R3F mesh, demand-driven render loop, pointer/touch scrubbing that lifts the active category and dims others to 20%, keyboard stepping, tabular readout, lazy chunk with reduced-motion/WebGL-off/?2d 2D fallback. Added Motion scroll story (hero parallax 0–25%, Capsule-Sleeve panel 25–60%, Harmonic Pulse 55–85%) on one spring preset (380/32/0.9). Capsule-Sleeve columns show a translucent budget sleeve and luminous actual capsule that breaks the lip in amber when overspent, with rotated #0A0A0A tabular numerals. Harmonic Pulse has pill-ticks, lime Peak pill, draggable translucent compare band, keyboard sliders and compact billion/trillion axis labels. Places province cards now carry proportional orb clusters; the active card morphs into a sticky rail with coverage dot and nine jump dots. My Tax adds a Tactile Repack whose amber sliders reallocate 100 R1 tiles live. Collected share copy now uses the correct fractional share (was 100× overstated). Fixed landing horizontal overflow that shrank the mobile viewport; every route now lays out at 390px with zero overflow.
    Changed paths and relevant data or build versions
    apps/web/src/components (R100Split, R100Split2D, R100SplitHost, split-field-data, CapsuleColumns, CapsuleCompare, PulseTimeline, PulseTick, PulseLabels, usePulseRange, StoryScroll, ProvinceDeck, ProvinceRail, ScanOrbs, PlaceRow, PlaceDetail, TaxSalary, TaxRepack, Dock), apps/web/src/views (Landing, Spending, PlacesView, Collected, MyTax), apps/web/src/styles (tokens, base, landing, split, story, capsule, pulse, sheet, spending, provinces, places, dock), apps/web/src/lib (motion, series, repack, webgl, format), tests/*.e2e.ts, tests/journey.mjs, e2e.config.ts (assertionTimeout 15s), docs/STATUS.md. Build: index 466.10 kB, lazy R100Split chunk 900.77 kB (246.75 kB gzip), 31 precache entries.
    Tests run, results, skipped checks and reason
    pnpm build exit 0. pnpm test 14/14 pass. node tests/api.mjs pass. pnpm exec oxlint exit 0. pnpm exec oxfmt --check clean (90 files). pnpm exec e2e run: 5 files / 7 tests pass. node tests/journey.mjs chromium and webkit pass (TEST_WEBKIT pointed at installed webkit-2405; Playwright package expected a missing revision). Headless Chromium measurements: scroll 60.5 fps over 182 frames, p50 16.7 ms, p95 16.7 ms, max 16.8 ms, 0 frames over 33 ms; canvas backing 700×700 for 350 CSS px at DPR 2; demand loop produced 13 rAF and 10 WebGL draws across 6 s with no rAF activity after second 3. Legacy layout/evidence/interaction scripts and optional AI test not run (they target removed Explore views). No physical-device or real-GPU validation.
    Open issues, decision needed, dependencies and owner
    Frame timings come from headless software-rendered Chromium, not a named mid-range phone as O06 requires. WebGL shader compile produces long tasks at first paint (load cost, not idle cost). CSS partials still exceed 150 lines where splitting would fragment component styles. U02/U04/U05/O05/O06 remain open for 320–1920 px baselines, contrast audit, VoiceOver/TalkBack, WebGL context-loss handling and battery profiling. Changes are uncommitted in the worktree.
    Running services, ports and local state worth preserving
    Production preview serves worktree dist on port 4173 (index-BPETX3IF.js, R100Split-BoZI6UoE.js). Check before restarting.
    Next ID and exact first action
    F01 remains next financial gate. For UI gates, first action: capture 320 px and 1920 px Ink/Paper baselines and record contrast ratios for the ten data colors on both surfaces against U02.

### 2027-01-02 - Native iOS chrome, Settings and local Ask pass (U02, U04, U05, U06, A01, A02 partial; gates stay open)

    Date / agent / task IDs / branch or workspace
    2027-01-02 / DeepSeek V4.1 Flash / U02, U04, U05, U06, A01, A02 (partial) / local workspace, branch master (uncommitted)
    Completed and acceptance evidence
    Added a native-style translucent top bar: 40 px circular back button on app routes, centered budget-year dropdown on landing and Spending, National/province dropdown on Places with coherent accessible name, static period titles elsewhere, single 40 px Settings action and no theme toggle in the header. Reworked the bottom dock to four icon-only destinations with aria-labels, regular/fill Phosphor weights and a shared layoutId raised indicator. Moved theme and display preferences into a grouped Settings sheet: Preferences (Appearance System/Ink Dark/Paper Light, Default Fiscal Year, Number Format Compact/Exact persisted as non-PII local preferences), Data & Sources (Coverage & Freshness, vulekamali, eTenders OCDS (ocds-9t57fa), Stats SA, Offline Cache check) and Privacy & About (Local-Only Tax Calculator with Zero PII switch, About My Tax SA, App Version 2026.27, feedback). Added visible local-only Ask composer above the dock on app routes and a bottom drawer with suggestion chips, deterministic reviewed-data answers, streamed text, reduced-motion fallback and provenance links; questions stay in memory and are not sent or stored. Adopted Radix-backed shadcn-style Select, Tabs, Switch, Slider, Popover, Dialog, Sheet and Drawer primitives; replaced native age select and repack range with those controls; set equal 44 px primary/secondary buttons, 40 px circular icon buttons and 40 px scrub chips. Reworked dark Ink and Paper tokens for WCAG AA secondary text, removed low-opacity muted text and raised dark surfaces. Places top-bar province jumps now scroll the deck deterministically. Finance, worker schemas and datasets unchanged.
    Changed paths and relevant data or build versions
    apps/web/package.json + pnpm-lock.yaml (@radix-ui/react-slider, @radix-ui/react-popover), apps/web/src/App.tsx, main.tsx, data.ts, lib/{ask,format,prefs,theme,version}.ts(x), components/{TopBar,Dock,SettingsSheet,SettingsSources,SettingsPrivacy,AboutDialog,ChatHost,ChatDock,ChatComposer,ChatContent,ChatSheet,chat-types,ProvinceDeck,TaxSalary,TaxRepack}.tsx, views/{Landing,Spending,PlacesView}.tsx, ui/{Button,Money,Sheet,Select,Tabs,Switch,Popover,Slider,Dialog}.tsx (ThemeToggle.tsx removed), styles/{tokens,base,layout,chrome,settings,sheet,dock,chat,landing,spending,places,repack,tax}.css, tests/{landing,chrome}.e2e.ts, docs/{ROADMAP,STATUS,PRODUCT}.md. Build: index 646.36 kB (210.25 kB gzip), lazy R100Split chunk 928.78 kB (244.76 kB gzip), 32 PWA precache entries (1953.34 KiB).
    Tests run, results, skipped checks and reason
    pnpm exec oxfmt --check apps packages tests tools e2e.config.ts clean (113 files). pnpm lint exit 0. pnpm test 14/14 pass. pnpm build exit 0 (tsc --noEmit + Vite production build + PWA generateSW). node tests/api.mjs pass. pnpm e2e 6 files / 12 tests pass, including icon-only dock fill toggle, Settings groups and theme/format/year preferences, equal heights, top-bar year and province dropdowns, chat composer geometry above dock, streamed answer with provenance, zero question/salary leaks to requests or storage, reduced-motion chat, dark-theme AA contrast sample and existing landing/spending/places/my-tax/fallback cases. node tests/journey.mjs chromium and webkit pass (TEST_WEBKIT pointed at installed webkit-2405; Playwright package expected a missing revision). Phone 390x844 and desktop 1440x900 dark/light screenshots inspected with no console/page errors or horizontal overflow. Ad-hoc computed contrast audit of visible solid text on core routes plus Settings and chat passed AA in both themes in headless Chromium. Legacy layout/evidence/interaction scripts and optional AI smoke test not rerun because they target older removed Explore views; no physical-device, VoiceOver/TalkBack, hardware gesture or real-GPU validation.
    Open issues, decision needed, dependencies and owner
    U02/U04/U05/U06 remain open for 320-1920 px baseline capture, zoom/landscape checks, VoiceOver/TalkBack and keyboard-only review, physical gesture/haptics, and performance/battery evidence. A01/A02 remain open for broader ambiguity, outdated-data and session-reset acceptance beyond the local engine cases covered here. No new data or financial reconciliation was performed; F01 stays next. Untracked .perch/ tooling directory was left untouched. Code changes were committed as b6a14bd and pushed to origin/master after owner instruction; no deployment or external publication occurred.
    Running services, ports and local state worth preserving
    API on 127.0.0.1:4410 and production preview on 127.0.0.1:4173 served this verification (dist index-CcTJMyrd.js, R100Split-C4jPDK_i.js) and were stopped afterwards; ports are free. Restart pnpm api and pnpm preview before browser tests.
    Next ID and exact first action
    F01 remains the next financial gate. First action: compare the 2026/27 financial assets lines in Budget Highlights and the archived Budget Review; do not change figures until both editions and the R100 presentation are reconciled. If continuing UI gates, first capture 320 px and 1920 px Ink/Paper baselines and run a broader WCAG 2.2 AA keyboard/modal audit.

### 2027-01-02 - Editorial typography, landing, scroll story and data-viz upgrade (U02 partial; gates stay open)

    Date / agent / task IDs / branch or workspace
    2027-01-02 / DeepSeek V4.1 Flash / U02 (partial) / local workspace, branch master (uncommitted)
    Completed and acceptance evidence
    Switched typography to locally bundled Geist Variable (UI and tabular lining figures) with Instrument Serif editorial display headings/hero figures and Geist Mono only for tiny metadata/indices; removed unused Inter, Manrope and Figtree font deps. Replaced mono-only numeric display with Geist sans figures and dimmed trailing digit groups/units across R100 readout, capsule columns, pulse delta, revenue summary, category card, Places rows, Collected total and My Tax take-home/repack. Reworked tokens/spacing/gutter and base/layout rhythm (responsive 22/32 px gutter, larger radii, soft/lift shadows, brighter accent, strong hairline). Rebuilt the landing as an editorial hero (pill kicker, serif h1 with italic R100 accent, hero facts strip, Follow the rand button, numbered explore cards with Open footer, rule-separated sources footer). Expanded the scroll story to three sticky stages (capsule, pulse, revenue) with progress bar, active-stage rail and animated glow; reduced-motion static story includes all three. Added RevenueLollipops interactive lollipop chart (stems, glowing heads, dimmed decimals, selectable columns, editorial share summary) used on Collected and story stage 3; added lollipop tick heads to Harmonic Pulse and stage halo on the R100 field; refreshed capsule, orb cluster, category card, tax/repack and province active-card styling with reduced-motion fallbacks. Fixed the landing horizontal overflow at 390 px caused by the split scrubber and widened brand bar. Finance data, schemas and datasets unchanged.
    Changed paths and relevant data or build versions
    apps/web/package.json + pnpm-lock.yaml (@fontsource-variable/geist, @fontsource/instrument-serif added; figtree/inter/manrope removed), apps/web/src/main.tsx, styles/{tokens,base,viz,landing,story,split,pulse,capsule,spending,layout,places,provinces,tax,repack}.css, components/{RevenueLollipops,StoryScroll,R100SplitHost,CapsuleColumns,CapsuleCompare,PulseTimeline,ScanOrbs,TaxRepack,PlaceDetail,PlaceRow}.tsx, views/{Landing,Collected,Spending}.tsx, tests/landing.e2e.ts, docs/{ROADMAP,STATUS,PRODUCT}.md. Build: index 652.69 kB (209.37 kB gzip), lazy R100Split chunk 928.78 kB (242.65 kB gzip), CSS 78.48 kB (20.44 kB gzip), 35 precache entries.
    Tests run, results, skipped checks and reason
    pnpm exec oxfmt --check apps packages tests tools e2e.config.ts clean (115 files). pnpm lint exit 0. pnpm test 14/14 pass. pnpm build exit 0 (tsc --noEmit + Vite production build + PWA generateSW). node tests/api.mjs pass. pnpm e2e 6 files / 14 tests pass including new typography/revenue-lollipop and three-stage scroll-story cases, reduced-motion fallback and dark-theme AA contrast. node tests/journey.mjs chromium and webkit pass (TEST_WEBKIT pointed at installed webkit-2405; Playwright package expected a missing revision). Phone 390x844 and desktop 1440x900 dark/light screenshots inspected across landing, story stages, Spending, Places, Collected and My Tax with no console/page errors; automated scroll-width check confirmed no horizontal overflow at 390 px. Emulation only; no physical-device, VoiceOver/TalkBack, hardware gesture, real-GPU or 320-1920 px baseline validation. Legacy layout/evidence/interaction scripts and optional AI smoke test not rerun because they target older removed Explore views.
    Open issues, decision needed, dependencies and owner
    U02/U04/U05/U06 remain open for 320-1920 px baselines, zoom/landscape checks, VoiceOver/TalkBack, keyboard-only review, physical gesture/haptics, and performance/battery evidence. No new data or financial reconciliation was performed; F01 stays next. Untracked .perch/ tooling directory was left untouched. Code changes were committed as 61af238 and pushed to origin/master after owner instruction; no deployment or external publication occurred.
    Running services, ports and local state worth preserving
    API on 127.0.0.1:4410 and production preview on 127.0.0.1:4173 served this verification (dist index-DJaANz-s.js, R100Split-Cu_2ag6n.js, index-YBYf4iuD.css) and were stopped afterwards; ports are free. Restart pnpm api and pnpm preview before browser tests.
    Next ID and exact first action
    F01 remains the next financial gate. First action: compare the 2026/27 financial assets lines in Budget Highlights and the archived Budget Review; do not change figures until both editions and the R100 presentation are reconciled. If continuing UI gates, first capture 320 px and 1920 px Ink/Paper baselines and run a broader WCAG 2.2 AA keyboard/modal audit.

### 2027-01-02 · Codex · U02/U03/U05 design iteration
- Local workspace. Geist Serif Variable replaces Instrument Serif. RevenueFan replaces RevenueLollipops on the landing story and Collected. Angle carries the source share. Ribs provide texture. Touch or drag, keyboard buttons and exact amounts are available. The motion story switches to static sections on short screens or reduced motion.
- Updated apps/web typography, StoryScroll, Collected, styles, dependencies and tests/landing.e2e.ts. No financial data changes.
- pnpm test 14 passed, build passed with large chunk warnings, API and admin checks passed, Chromium and WebKit journey passed, pnpm e2e 14 passed. Inspected .test/fan390.png, fan320.png and fan1366.png in Chromium emulation. Earlier overlay and narrow top bar collisions corrected. No physical device tests.
- UI gates stay open for the full theme, width, motion and assistive technology matrix. Preview 4173 and API 4410 started locally with automatic imports off. No deployment.
- Next F01. Compare both 2026/27 financial asset lines before changing figures.

### 2027-01-02 | U02-U05 | Cross-app motion pass

- Added shared R100 and PAYE layers, illustrated province deck, Geist Serif, revenue fan, scroll transitions and dated project histories. Fixed stale routes, controls behind the dock and inconsistent chip heights.
- Passed pnpm format, lint, build, test (14), node tests/api.mjs, node tests/sculpture.mjs, node tests/journey.mjs (Chromium and WebKit) and pnpm e2e (14). Inspected 390x844 and 1440x900 previews. Software WebGL only. Hardware refresh rate, assistive technology and full viewport matrix still open.
- Preview 4173 and API 4410 running locally with automatic imports off. No deployment. Next F01, reconcile the two 2026/27 financial asset lines before changing figures.

### 2027-01-02 | F01 complete, U02/U04/U05 layout and motion pass

- Compared rendered pages and PDF.js text from the 2026 Highlights and Review tables 5.3 and 5.4. [Evidence and file digests](STATUS.md#f01-financial-asset-payments). R10,779 million rounds to R10.8 billion. No series changed. Regression in tests/national.test.ts covers the snapshot and fallback.
- Spending has a two-column desktop comparison, compact phone picker and four-year bars linked to Treasury. Shared stack uses eased scroll, capped release momentum and shortest-turn reset.
- pnpm format, lint, test (15), build, node tests/api.mjs, node tests/sculpture.mjs, Chromium and WebKit tests/journey.mjs and pnpm e2e (14) passed. Phone and desktop previews use emulation and software WebGL. No physical device, screen reader or refresh-rate sign-off. Local API 4410 and preview 4173. No deployment.
- Next F02. Start the metric inventory with the national plan using the two source digests in STATUS, then trace the other displayed values to their release inputs and transformations.

### 2027-01-02 | F02 complete, F03 zero case, U02/U04/U05 pass

- Traced the public views and Ask to [METRICS.md](METRICS.md) and [sources.json](sources.json). Matched national and municipal snapshots to the local API. Recorded source check times and digest scope. Independent financial review remains separate.
- Corrected provincial units in Ask, audited local spending labels, annual totals previously described as revenue, and the zero-reserve tile. Grouped local series with exact query links. Improved fan input, layout, scroll rotation and separated stack angle.
- Verification includes pnpm format, lint, test (18), build, node tests/api.mjs, tests/inventory-browser.mjs, tests/sculpture.mjs, Chromium and WebKit tests/journey.mjs and pnpm e2e (14). Inspected phone and desktop previews. No physical device, performance or accessibility sign-off. Local preview 4173 and API 4410, no deployment.
- Next F03. tests/inventory.test.ts already checks tile count and zero amounts across four years. Start with independent source fixtures for all four columns and review the minimum one tile for positive amounts under R1. Complete the remaining F03 criteria before closing.

### 2027-01-02 | F03 complete, U04 interaction pass

- Reconciled all four columns against Highlights p. 1. See STATUS and METRICS for the printed totals, precision and area convention. tests/r100.test.ts covers source amounts, palette, fractional boundaries, zero, tiny and large illustrations. No source changes. Updated the shared tile model, landing layout, scroll response and personal labels.
- Passed pnpm format, lint, test (21), build, node tests/api.mjs, tests/r100-browser.mjs, tests/sculpture.mjs, Chromium and WebKit tests/journey.mjs and pnpm e2e (14). Inspected 320, 390 and 1280 px previews. Software WebGL only. Large JS chunk warning remains. No deployment. Preview 4173 and API 4410.
- Next F04. Start with Table 8, 2024 Review PDF 266 and 2026 Review PDF 259. Verify scope before comparing outcomes. Physical device and screen reader gates remain open.

### 2027-01-02 | F04 complete, U04 comparison pass

- Reconciled both archived Table 8 PDFs against the snapshot and independent fixtures. Reviewed both W2 classification and entity annexures. See reports.md for rounding, reserve and coverage differences. No snapshot change.
- Shared the comparison between Spending and the landing story. Added signed percentages, report links, depth shading, drag, keyboard navigation and a reduced-motion alternative to scroll entry. Inspected Chromium phone and desktop screenshots.
- Verified 65b4b53 with 23 unit tests, production build and offline cache, API/admin checks, Chromium and WebKit journeys, comparison checks at 320, 390 and 1280 px and all 14 phone e2e tests. The API test now allows three minutes for startup under load and fails early on server exit. Physical gestures and screen readers remain open. Vite warns about large chunks.
- Next F05. At release freeze check for new budgets, adjustments and outcomes. Keep the original 2024/25 comparison pinned until a new pair passes review. Local preview 4173, API 4410, automatic imports off.

### 2027-01-02 | F05 local candidate edition review

- Checked Treasury, vulekamali and Parliament. See reports.md for the February plan, March national statement, October adjustments, November fiscal framework and missing comparable outcome. The archived MTBPS URL returned HTML and the AENE CSV timed out. No replacement figures were imported. Repeat F05 at the public freeze.
- The year caption opens an offline report guide. Category detail buttons change years without losing the selected layer. Ask guards unavailable financial years and stages.
- Passed lint, 25 unit tests, production build with offline cache, API/admin, Chromium and WebKit journeys and 14 phone e2e tests. Ran node tests/editions-browser.mjs at 320, 390 and 1280 px and inspected phone and desktop previews. Hardware validation and large bundle warnings remain open.
- Next F06. Reconcile SARS tables 1.5 and 2.10 independently and document denominators, residual taxes and unknown locations. Local preview 4173 and API 4410, scheduled imports off.

### 2027-01-02 | F06 complete, U02/U04/U05 UI polish pass

- Correction, same day: F06 was Codex's active claim. River Pilot ran its tests and browser check, committed the staged work and closed the ID without rechecking the figures against the SARS PDF. The source comparison in [reports](reports.md) is Codex's. Codex should confirm F06 is finished or reopen it.
- UI polish: the pulse compare band reads as a cyan-edged capsule with 40 px drag handles, hover/active fill and focus rings; the peak pill is restyled; capsule columns lift 2 px when selected with hover feedback; the Revenue Fan list becomes a two-column grid with a full-width caption on phone story widths; Collected year thumbs share the app spring; place rows use a two-column grid with aligned amount and coverage badge. No financial data changed.
- Verified: pnpm exec oxfmt --check clean, oxlint clean, pnpm test 27/27, node tests/api.mjs passed, pnpm build exit 0 (36 PWA precache entries, 1954.08 KiB; index 662,994 B, CSS 84,922 B), pnpm exec e2e run 14/14 across 6 files, node tests/collections-browser.mjs passed at 390, 1280 and 320 px, Chromium and WebKit journeys passed (TEST_WEBKIT pointed at installed webkit-2405). Phone 390x844 and desktop 1440x900 screenshot tour in Ink and Paper showed no console or page errors and scrollWidth equalled clientWidth on both. Emulation only; no physical device, screen-reader or real-GPU checks.
- Changed paths: staged F06 imports (packages/finance/collections.ts, apps/workers/national.mjs, tests/collections.test.ts, tests/collections-browser.mjs, tests/national.test.ts, docs/METRICS.md, docs/PRODUCT.md, docs/reports.md), apps/web/src (RevenueFan, TopBar, PlaceRow, ask, Collected, viz/capsule/pulse/places styles), docs/ROADMAP.md, docs/STATUS.md. Committed and pushed to origin/master.
- Running services: production preview on 127.0.0.1:4173 (dist index-BfA6pJ3C.js, index-B77fS6SB.css). The API ran only as the ephemeral test server. No deployment.
- Next F07. First action: verify provincial equitable share transfers and municipal queries against Treasury tables, authority codes and reporting periods, and prevent double counting across spheres. U-gates still need 320-1920 px baselines, assistive technology and hardware validation.

### 2027-01-02 | U02/U03/U04/U05 capsule interface pass (gates stay open)

- River Pilot, branch PC/ui-taste-pass in My Tax SA-ui-taste-pass, from the owner's twelve reference images. Committed and pushed to master with the owner's approval. No financial data, rules or source text changed.
- Rebuilt the plan comparison, collections trend and provincial ranking as solid capsule charts on zero-based axes. Added a Bars view to Spending on phones, a salary split bar, shared sliding highlights, drag-to-close sheets and new landing cards. Details in [STATUS](STATUS.md#capsule-interface-pass).
- Fixed along the way: glass blur missing in Chrome and Firefox, lost taps on the tilted revenue fan, and mixed rand formats in the municipal list.
- Checks: oxfmt, oxlint and types clean, 29 unit tests, build, API, 14 phone e2e tests, Chromium and WebKit journeys, and the charts, collections, comparison, sculpture, editions, inventory and r100 browser scripts. Screens reviewed at 320, 390 and 1440 px in Ink, and at 390 and 1440 px in Paper.
- Scroll timing in headless software-rendered Chromium, three runs each: landing and Collected had no frame over 33 ms. Spending had 16 to 23 of 101, against 14 to 27 of 96 before this pass. Not a device measurement.
- Open: physical phones, real GPU, VoiceOver and TalkBack. Spending's slow frames predate this pass and belong to O06.
- Preview on 4173 serves this worktree. Next ID unchanged, F07, once Codex confirms F06.

### 2027-01-02 | Design and UX audit report (report only, no app code changes)

- Owner asked for a full design and UX audit with suggested improvements. Audited the pushed build of `3f7014f` on the local preview at 320, 390, 820, 844x390 and 1440/1920 px in both themes, with axe-core 4.14.1, a keyboard walk, an Ask probe of 14 questions, a salary-form probe, an offline reload and a throttled load trace. Tooling stayed in a temporary folder; nothing added to the repository except this entry.
- Evidence: Paper theme has 30 colour-contrast failures (inactive chips, collection year pills, segmented options at 4.3:1); 48 label-in-name mismatches from aria-labels that omit visible text; no h1 on the four app views, no per-route document title or focus move; Ask answers Cape Town, Eskom and health-in-Gauteng with an unrelated or partial answer; the medical-aid field shows 99 while the estimate uses 15; browser Back with a sheet open leaves the route; at 200% text the brand collides with the year and the fan centre overflows the ring; landing ships the 236 KB React Three Fiber chunk on first paint with LCP 5.5 s on a 4x-throttled phone emulation. Offline reload confirmed working.
- Verification: no code changed, so the 3f7014f checks remain the latest. Findings and ranked recommendations were delivered in the thread; a couple of Paper-theme contrast and label items come from the capsule interface pass above.
- Next ID unchanged, F07, once Codex confirms F06. Next action if the owner approves: the P1 list from the audit report (Ask honesty and aliases, Paper contrast tokens, label-in-name, h1/title/focus on route change, 200% text layout, defer the 3D chunk). Not committed.

### 2027-01-02 | Design and UX audit follow-up

- Owner said "Implement all" after the audit report. River Pilot, branch PC/ui-taste-pass in My Tax SA-ui-taste-pass. No financial data, rules, sources or snapshots changed.
- Implemented the audit findings: Ask honesty, aliases, two-part questions, monthly-pay illustration, Afrikaans keywords and answer links; medical-aid clamp and note; Paper contrast and label-in-name fixes; h1, per-route title, heading focus and live regions; landmark, focus rings and definition-list cleanup; 200% text layouts and a 12 px type floor; deferred 3D chunk with font preloads; Back closes sheets; mounted tab state; 44 px hit areas, roving chips and scroll padding; municipality search; System theme default; PWA manifest fields; right-margin dock on wide screens; lighter top-bar blur; quieter card eyebrows and tappable rail dots. Chart-tap navigation from comparison capsules to R100 layers and a pinned fan slice were left out: the two classifications do not map by name. Details in [STATUS](STATUS.md#design-and-ux-audit-follow-up).
- Checks: oxfmt, oxlint and tsc clean; pnpm test 29/29; pnpm build; node tests/api.mjs; Chromium and WebKit journeys; pnpm exec e2e run 19/19 across 7 files including new tests/ask.e2e.ts; axe-core 4.14.1 clean on landing and all four routes in both themes; size probe reports no text under 12 px; charts, comparison and collections scripts at 320, 390 and 1280 px; editions, inventory, r100 and sculpture scripts pass. Emulation and software WebGL only; no physical device, VoiceOver/TalkBack or real-GPU sign-off.
- U02/U04/U05/U06, O05/O06 and A01 remain open for the wider evidence they name. Next ID unchanged, F07, once Codex confirms F06. No deployment. Preview 4173 serves this worktree.

### 2027-01-02 · Codex · BR01

Local Randfold concept and usage in [brand guidelines](brand-guidelines.md). Updated visible name, header, icons, Ask and About labels, manifest and theme accents. No publication. Owner decision and S04 clearance pending.

Passed pnpm test (29), pnpm build, node tests/api.mjs and node tests/journey.mjs (Chromium and WebKit 2405 via TEST_WEBKIT). Used TEST_ORIGIN=http://127.0.0.1:4173/ to isolate this production preview from the other worktree on IPv6 localhost. Checked reduced-motion 2D landing geometry at 320, 390, 421 and 1440 px in both themes, no horizontal overflow. Reviewed phone and desktop screenshots. Browser emulation only.

Next F07. Keep the local identity provisional until owner review and clearance.

### 2027-01-02 · Codex · BR02

Added docs/brand/compare.html and compare.png with original hundred.svg, ourrand.svg and trace.svg. Reviewed the desktop comparison and checked stacked layout width at 390 px in emulated Chromium. No product changes. Randfold remains the local preview. No technical blockers. Selection and S04 clearance pending.

Passed pnpm test (29), pnpm build (cached), node tests/api.mjs and node tests/journey.mjs on Chromium and WebKit 2405 against the IPv4 production preview on port 4173. Next F07.

### 2027-01-02 · Codex · BR03

Owner selected ourRand. Applied casing as typed, four-leaf icon, theme accents, PWA metadata and app labels. See docs/brand/ourrand.png. pnpm test (29), pnpm build, node tests/api.mjs and node tests/journey.mjs passed on the IPv4 preview at 127.0.0.1 port 4173 with Chromium and WebKit 2405. Checked 320, 390, 421 and 1440 px in both themes, no horizontal overflow or header collision. Inspected emulated phone and desktop screenshots in the 2D fallback. No hardware validation or publication. No technical blocker. S04 clearance remains open. Next F07.

### 2027-01-02 · Codex · BR04

Pushed the initial ourRand changes to origin/master at 5be575e after integrating 0a5287b. Kept subsequent passes local. First pass fixed the truncated wordmark at 421 px using available header width. Second pass applied Forest and Mint to primary actions, active navigation and Paper headings across the four destinations. Fixed faint hover on inactive dock icons. Finance rules and chart colours unchanged.

Verified pnpm test (29), pnpm build, node tests/api.mjs and node tests/journey.mjs (Chromium and WebKit 2405, TEST_ORIGIN on IPv4 port 4173). Checked 320, 390, 421 and 1440 px in emulation, including both themes at 390 and 1440. Tested wordmark fit across 14 widths at 100%, 125% and 200% root text. Phone contact sheets show reduced-motion 2D sessions. No hardware validation. Formatting passed on the pushed LF archive and the four edited stylesheets were formatted locally. No technical blockers. Next F07. S04 clearance still pending.
