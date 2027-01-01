import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const by = (name) => p.getByRole("button", { name, exact: true });
  const goto = async (route) => p.goto("http://localhost:4173/" + route);
  await goto("");
  await p.locator(".orbit canvas").waitFor();
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("treasury-v1") || "null")?.national?.projects.length === 14,
  );
  const rect = await p.locator(".orbit").boundingBox();
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x - 80, y, { steps: 7 });
  await p.mouse.up();
  await p.locator(".read").getByText("Social development").waitFor();
  const session = await context.newCDPSession(p);
  async function swipe(dx, dy) {
    const point = (type, k) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + dx * k, y: y + dy * k }],
      });
    await point("touchStart", 0);
    for (let k = 1; k <= 8; k++) await point("touchMove", k / 8);
    await point("touchEnd", 1);
  }
  await swipe(78, 0);
  await p.locator(".read").getByText("Learning and culture").waitFor();
  await swipe(0, -148);
  await p.waitForFunction(() => window.scrollY > 30);
  await goto("#revenue");
  await by("2017/18").click();
  await p.getByText("R1.22 trillion").waitFor();
  await p.getByText("R460.95 bn").waitFor();
  await p.waitForTimeout(800);
  await p.screenshot({ path: ".test/collection.png" });
  await goto("#projects");
  await p.locator(".stagePicker button").filter({ hasText: "Construction" }).click();
  assert.equal(await p.locator(".initiative").count(), 2);
  await p.locator(".initiative button").first().click();
  await p.getByText("Treasury · Table D.8").waitFor();
  await p.waitForTimeout(500);
  await p.screenshot({ path: ".test/pipeline.png" });
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.locator(".initiative").last().waitFor({ state: "attached" });
  assert.equal(await p.locator(".initiative").count(), 14);
  assert.deepEqual(errors, []);
  console.log("Mouse, touch, page scroll, tax periods, projects and offline checks passed");
} finally {
  await browser.close();
}
