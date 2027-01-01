import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(14000);
  const go = async (id) => p.goto("http://localhost:4173/#" + id);
  const shot = async (name) => {
    await p.waitForTimeout(850);
    await p.screenshot({ path: ".test/" + name + ".png" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await go("comparison");
  await p.locator(".coins canvas").waitFor();
  await shot("compare");
  const rect = await p.locator(".coins").boundingBox();
  const session = await c.newCDPSession(p);
  for (let i = 0; i <= 10; i++)
    await session.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : i === 10 ? "touchEnd" : "touchMove",
      touchPoints: i === 10 ? [] : [{ x: rect.x + rect.width * 0.8 - i * 15, y: rect.y + 80 }],
    });
  await p.locator(".duel").getByText("General public services").waitFor();
  await p.locator(".pairNumbers").click();
  await p.getByText("R517,054.1 m").waitFor();
  await p.setViewportSize({ width: 1366, height: 870 });
  await shot("compare-wide");
  await p.setViewportSize({ width: 390, height: 844 });
  await go("contracts");
  const search = p.getByRole("searchbox");
  await search.fill("vodacom");
  await p.locator(".initiative button").click();
  await p.getByText(/linked award/).waitFor();
  await shot("contract");
  await search.fill("xxxxxxx");
  await p.getByText("Clear search and filters").click();
  assert.equal(await p.locator(".initiative").count(), 14);
  await go("projects");
  await p.getByText("Belhar Regional Hospital", { exact: true }).click();
  await p.getByRole("button", { name: /^Follow On this device/i }).click();
  await p.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration())?.active);
  await c.setOffline(true);
  await go("saved");
  await p.reload();
  await p.locator(".initiative button").first().click();
  await p.getByText(/May 2025 · Table/).waitFor();
  await shot("watch");
  await go("contracts");
  await p.getByText("14 contracts").waitFor();
  await go("comparison");
  await p.getByText(/20,814.5 million/).waitFor();
  assert.deepEqual(errors, []);
  console.log("Comparison, swipe, contracts, project tracking and offline passed");
} finally {
  await browser.close();
}
