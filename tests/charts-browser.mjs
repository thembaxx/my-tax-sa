import { chromium } from "playwright";
import assert from "node:assert/strict";

// Checks that what the charts draw matches the figures they label, and that glass blur ships.
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const near = (a, b, tolerance, message) =>
  assert(Math.abs(a - b) <= tolerance, `${message}: ${a} against ${b}`);
try {
  for (const width of [390, 1280, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(20000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));

    await p.goto("http://localhost:4173/#spending");
    await p.locator(".capsule-col").first().waitFor();
    for (const selector of [".dock", ".chat-dock", ".topbar-btn"])
      assert.match(
        await p
          .locator(selector)
          .first()
          .evaluate((el) => getComputedStyle(el).backdropFilter),
        /blur/,
        `${selector} blurs what is behind it`,
      );
    const columns = await p.locator(".capsule-col").evaluateAll((cols) =>
      cols.map((col) => {
        const [, actual, plan] = col
          .getAttribute("aria-label")
          .match(/R([\d,.]+)m actual against R([\d,.]+)m/);
        const box = (name) => col.querySelector(name).getBoundingClientRect();
        const line = box(".capsule-plan");
        return {
          actual: Number(actual.replaceAll(",", "")),
          plan: Number(plan.replaceAll(",", "")),
          fill: box(".capsule-fill").height,
          line: box(".capsule-track").bottom - (line.top + line.height / 2),
        };
      }),
    );
    const perRand = columns[0].fill / columns[0].actual;
    for (const column of columns) {
      near(column.fill, column.actual * perRand, 1, "Capsule height");
      near(column.line, column.plan * perRand, 1, "Plan line");
    }

    const bars = p.getByRole("button", { name: "Bars", exact: true });
    assert.equal(await bars.count(), width < 850 ? 1 : 0);
    if (width < 850) {
      await bars.click();
      const health = p.locator("button.bar-row").filter({ hasText: "Health" });
      await health.click();
      assert.equal(await health.getAttribute("aria-pressed"), "true");
      await p.getByRole("heading", { name: "Health", level: 2 }).waitFor();
      await p.waitForTimeout(1300);
      const shares = await p.locator("button.bar-row").evaluateAll((rows) =>
        rows.map((row) => ({
          value: Number(row.getAttribute("aria-label").split(" R")[1]),
          width: row.querySelector(".bar-fill").getBoundingClientRect().width,
        })),
      );
      assert.equal(shares.length, 10);
      const scale = shares[0].width / shares[0].value;
      for (const share of shares) near(share.width, share.value * scale, 1, "Bar width");
      await p.getByRole("button", { name: "Layers", exact: true }).click();
      await p.locator(".sculpture").waitFor();
    }

    await p.goto("http://localhost:4173/#collected");
    const chart = p.getByTestId("pulse-timeline");
    await chart.scrollIntoViewIfNeeded();
    await p.getByTestId("pulse-handle-a").press("Home");
    await p.waitForTimeout(1500);
    assert.match(await p.getByTestId("pulse-delta").innerText(), /\+235\.8%/);
    const levels = await chart.evaluate((el) => {
      const ticks = [...el.querySelectorAll(".pulse-tick")].map(
        (tick) => tick.getBoundingClientRect().top,
      );
      const lines = [...el.querySelectorAll(".pulse-level")].map((line) => {
        const rect = line.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      return { from: [lines[0], ticks[0]], to: [lines[1], ticks.at(-1)] };
    });
    near(...levels.from, 1.5, "Start line meets its column");
    near(...levels.to, 1.5, "End line meets its column");

    await p.getByRole("button", { name: "Settings" }).click();
    const sheet = p.getByRole("dialog");
    await sheet.waitFor();
    await p.waitForTimeout(600);
    if (width !== 320) {
      const grip = await p.locator(".sheet-grabber").boundingBox();
      const x = grip.x + grip.width / 2;
      await p.mouse.move(x, grip.y + 2);
      await p.mouse.down();
      await p.mouse.move(x, grip.y + 90, { steps: 5 });
      await p.mouse.move(x, grip.y + 240, { steps: 5 });
      await p.mouse.up();
    } else {
      await p.keyboard.press("Escape");
    }
    await sheet.waitFor({ state: "hidden" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    await p.close();
    console.log("Charts passed", width);
  }
} finally {
  await browser.close();
}
