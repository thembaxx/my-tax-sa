import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(9000);
  const shot = async (name) => {
    await p.waitForTimeout(950);
    await p.screenshot({ path: ".test/" + name + ".png" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  };
  await p.goto("http://localhost:4173/");
  const canvas = p.locator(".split-stage canvas");
  await canvas.waitFor();
  await shot("budgetPhone");
  const box = await canvas.boundingBox();
  await p.touchscreen.tap(box.x + box.width * 0.36, box.y + box.height * 0.55);
  await p.waitForFunction(
    () => !document.querySelector(".split-readout").getAttribute("aria-label").includes("Learning"),
  );
  await p.setViewportSize({ width: 1280, height: 850 });
  await shot("budgetWide");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 320, height: 700 });
  await p.reload();
  await p.locator(".tile-cell").first().waitFor();
  assert.equal(await p.locator(".tile-cell").count(), 100);
  await p.locator(".split-stage").press("ArrowLeft");
  await p.getByLabel("Contingency reserve: R0.19 of every R100").waitFor();
  await shot("budgetSmall");
  await p.goto("http://localhost:4173/#spending");
  await p.locator(".pool-note summary").click();
  await p.locator(".pool-note p").last().waitFor();
  assert.deepEqual(errors, []);
  console.log("3D touch, fractional tiles, narrow keyboard view and funding note passed");
} finally {
  await browser.close();
}
