import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const width of [390, 1280, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: true,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(10000);
    await p.goto("http://localhost:4173/#spending");
    const chart = p.locator(".comparison");
    await chart.waitFor();
    await p.waitForTimeout(800);
    await chart.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 115));
    await p.waitForTimeout(750);
    await p.screenshot({ path: ".test/compare" + width + ".png" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const bars = chart.locator(".capsule-col");
    const status = chart.getByRole("status");
    await bars.first().tap();
    await bars.first().press("ArrowRight");
    assert.equal(await bars.nth(1).getAttribute("aria-pressed"), "true");
    await bars.nth(1).press("End");
    assert.equal(await bars.last().getAttribute("aria-pressed"), "true");
    await chart.getByRole("button", { name: /^Health:/ }).click();
    assert.match(await status.innerText(), /116.1m under plan/);
    await chart.getByRole("button", { name: /included/ }).click();
    const sheet = p.getByRole("dialog");
    await sheet.waitFor();
    assert.equal(await sheet.locator("a").count(), 4);
    assert.match(await sheet.innerText(), /Reserve for unexpected costs/);
    await p.keyboard.press("Escape");
    await sheet.waitFor({ state: "hidden" });
    assert.match(await status.innerText(), /Health/);
    await p.close();
    console.log("Comparison passed", width);
  }
} finally {
  await browser.close();
}
