import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 220));
  });
  p.setDefaultTimeout(12000);
  const go = (id) => p.goto("http://localhost:4173/#" + id);
  const shot = async (name) => {
    await p.waitForTimeout(650);
    await p.screenshot({ path: ".test/" + name + ".png" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  };
  await go("spending");
  await p.locator(".layer-scene canvas").waitFor();
  await shot("layers");
  const chips = p.locator(".budget-stage .scrub-chip");
  assert(
    (await chips.first().boundingBox()).y + 40 < (await p.locator(".dock").boundingBox()).y - 56,
  );

  await p.setViewportSize({ width: 1280, height: 900 });
  await shot("wideBudget");
  const chart = await p.locator(".budget-stage .sculpture").boundingBox();
  const picker = await p.locator(".budget-stage .scrubber").boundingBox();
  assert(
    chart.x + chart.width < picker.x &&
      Math.abs(chart.y + chart.height - picker.y - picker.height) < 2,
  );
  await chips.filter({ hasText: "Financial asset payments" }).click();
  await p.getByRole("button", { name: "Explore details" }).click();
  await p.getByText(/shows R10,779 million/).waitFor();
  await shot("sourceCheck");
  await p.setViewportSize({ width: 320, height: 690 });
  await shot("phoneSource");
  assert(await p.locator(".year-list").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await chips.first().click();
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.getByLabel("Separate layers").click();
  await p.getByLabel("Next layer").click();
  await p.locator(".layer-step").getByText("Social development").waitFor();
  const rect = await p.locator(".layer-scene").boundingBox();
  await p.mouse.move(rect.x + 120, rect.y + 90);
  await p.mouse.down();
  await p.mouse.move(rect.x + 220, rect.y + 90, { steps: 6 });
  await p.mouse.up();
  await shot("exploded");
  await p.locator(".milestones summary").filter({ hasText: "Belhar" }).click();
  await p
    .locator(".project-track")
    .filter({ hasText: "May 2025" })
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await shot("milestones");
  await go("places");
  await p.locator(".landscape").first().waitFor();
  await shot("scenery");
  await p.setViewportSize({ width: 1440, height: 900 });
  await shot("widePlaces");
  await go("my-tax");
  await p.locator("#salary").fill("25000");
  await p.locator(".layer-scene canvas").waitFor();
  await p.locator(".sculpture").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await shot("myLayers");
  const original = await p.locator(".layer-step strong").innerText();
  await p.getByRole("button", { name: "Every R100" }).click();
  assert.notEqual(await p.locator(".layer-step strong").innerText(), original);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator(".layer-flat").waitFor();
  assert.deepEqual(errors, []);
  console.log("Layer gestures, projects, places and PAYE passed");
} finally {
  await b.close();
}
