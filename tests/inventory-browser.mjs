import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const shot = async (name) => {
    await page.waitForTimeout(450);
    await page.screenshot({ path: ".test/" + name + ".png" });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  };
  await page.goto("http://localhost:4173/#collected");
  const first = page.locator(".fan-list button").first();
  await first.press("ArrowDown");
  assert.equal(await page.locator(".fan-list button").nth(1).getAttribute("aria-pressed"), "true");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("receipts");
  await page.setViewportSize({ width: 1180, height: 800 });
  await shot("wideReceipts");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("http://localhost:4173/#places");
  await page.locator(".place-card-main").first().click();
  await page.getByRole("dialog").locator(".place-row").first().click();
  const links = page.locator(".municipal-lines a");
  await links.first().waitFor();
  assert.equal(await links.count(), 9);
  for (const [index, year] of [2023, 2024, 2025].entries()) {
    const url = new URL(await links.nth(index).getAttribute("href"));
    assert(url.searchParams.get("cut").includes("year:" + year));
    assert(url.searchParams.get("cut").includes('item.code:"4400"'));
  }
  await shot("localSpending");
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  const ask = page.getByLabel("Ask where your R100 goes");
  await ask.fill("Buffalo City");
  await ask.press("Enter");
  await page.getByTestId("chat-answer").filter({ hasText: "audited spending" }).waitFor();
  console.log("Source links, local spending and revenue passed");
} finally {
  await browser.close();
}
