# Local development tools

## Browser checks with e2e

The [e2e runner](https://github.com/e2e-inc/e2e) can check the public R100 journey using accessible names and exact assertions. This works with Vite's built React app without any client-side dependency. Keep the existing Playwright journey for offline reload, privacy and cross-browser regression checks.

The workspace pins [e2e 0.26.1](https://registry.npmjs.org/e2e/0.26.1) and [@e2e-dev/web 0.17.2](https://registry.npmjs.org/@e2e-dev%2fweb/0.17.2). Both declare Node `^22.22.3 || >=24.8.0`. Use the project's pnpm version and a compatible Node release.

1. Run `pnpm install --frozen-lockfile` from the workspace root. Run `pnpm exec e2e-web install chromium` to fetch the [browser binary](https://e2e.com/docs/reference/web) before working offline.
2. Run `pnpm build` and `pnpm preview`. Check that the production preview is listening on port 4173.
3. In another terminal, run `pnpm exec e2e run` with the [web target](https://e2e.com/docs/web) configured for `http://127.0.0.1:4173`. Keep the preview running for `node tests/journey.mjs`.

The upstream [Chromium installer](https://github.com/e2e-inc/e2e/blob/main/packages/web/src/install.ts) maps Windows x64 and ARM64 to the Win64 archive. It also lists 32-bit Windows, macOS and Linux targets. The upstream [Firefox and WebKit manifest](https://github.com/e2e-inc/e2e/blob/main/packages/web/browsers.json) lists Windows and Linux on x64 and ARM64, plus Apple silicon. These lists describe upstream downloads. A narrow viewport on Windows cannot validate a physical phone.

The project also offers separate Android and iOS engines and experimental Electron and native desktop support. The browser engine is sufficient for this PWA.

### Accounts and privacy

Locator tests and ordinary assertions need no model, subscription, key or hosted browser. Skip the [setup wizard](https://e2e.com/docs/quickstart) in this workspace. Its unattended defaults add agent settings and select an external model gateway. Hosted browsers and model providers may incur charges. Keep those integrations disabled and avoid real payroll, private questions and credentials in test inputs, screenshots and recordings.

## Oxlint and Oxfmt

Use the workspace binaries from the root. [Oxlint](https://oxc.rs/docs/guide/usage/linter/config) recognises `.oxlintrc.json` or `oxlint.config.ts`. Its default rules cover correctness. Run `pnpm exec oxlint` for diagnostics and keep strict TypeScript checks in the build.

[Oxfmt](https://oxc.rs/docs/guide/usage/formatter/config) discovers the nearest `.oxfmtrc.json` or `oxfmt.config.ts` for each file. Its default print width is 100. Use `pnpm exec oxfmt --check <path>` to review formatting without writing. Limit formatting changes to reviewed source files and exclude downloaded evidence, generated releases and build outputs. For either tool, choose one configuration format per directory.
