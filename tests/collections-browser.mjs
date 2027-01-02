import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const width of [390, 1280, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: true,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(30000);
    const shot = async (part) => {
      await p.waitForTimeout(700);
      await p.screenshot({ path: ".test/" + part + width + ".png" });
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    };
    await p.goto("http://localhost:4173/#collected");
    const years = p.locator(".collection-years button");
    const fan = p.locator(".fan-list button");
    await years.last().waitFor();
    await shot("cash");
    // Check every rib in screen space while the fan turns. A displaced pivot
    // lets ribs cross the central readout even when the final frame looks right.
    const svg = p.locator(".fan-flower svg");
    const radialError = await svg.evaluate(async (root) => {
      let worst = 0;
      for (let frame = 0; frame < 12; frame++) {
        window.scrollTo(0, frame * 9);
        await new Promise(requestAnimationFrame);
        const inverse = root.getScreenCTM().inverse();
        for (const path of root.querySelectorAll("path")) {
          const tip = new DOMPoint(0, -68)
            .matrixTransform(path.getScreenCTM())
            .matrixTransform(inverse);
          worst = Math.max(worst, Math.abs(68 - Math.hypot(tip.x - 150, tip.y - 150)));
        }
      }
      window.scrollTo(0, 0);
      return worst;
    });
    assert(radialError < 0.1, "Ribs share the same centre");
    await p.waitForTimeout(800);
    const spot = await svg.evaluate((root) => {
      const pt = new DOMPoint(150, 250).matrixTransform(root.getScreenCTM());
      return { x: pt.x, y: pt.y };
    });
    await p.touchscreen.tap(spot.x, spot.y);
    assert.equal(await fan.nth(1).getAttribute("aria-pressed"), "true");
    await fan.first().click();
    await years.last().press("Home");
    assert.match(await p.locator(".collected-total").textContent(), /598,705/);
    await fan.first().press("ArrowDown");
    assert.match(await p.locator(".fan-copy").innerText(), /147,941/);
    await years.nth(2).tap();
    assert.match(await p.locator(".fan-copy").innerText(), /297,998/);
    await fan.last().tap();
    assert.match(await p.locator(".fan-copy").innerText(), /240,101/);
    const region = p.locator(".residence");
    await region.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 78));
    await shot("residence");
    const rows = region.locator("li");
    assert.equal(await rows.count(), 9);
    assert.match(await rows.first().innerText(), /44.2%/);
    await region.getByRole("button", { name: "Rand millions" }).tap();
    assert.match(await rows.first().innerText(), /283,327/);
    await region.locator("summary").click();
    assert.match(await region.innerText(), /86.4%/);
    if (width === 390) {
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await p.context().setOffline(true);
      await p.reload();
      const input = p.getByLabel("Ask where your R100 goes");
      await input.fill("How much tax was collected in Gauteng?");
      await input.press("Enter");
      await p.getByTestId("chat-answer").filter({ hasText: "44.2% of R641,431 million" }).waitFor();
    }
    await p.close();
    console.log("Collected passed", width);
  }
} finally {
  await browser.close();
}
