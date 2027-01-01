import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  await p.goto("http://localhost:4173/");
  const bad = [];
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width, height: width < 500 ? 800 : 960 });
    await p.evaluate(() => localStorage.setItem("theme", "system"));
    await p.reload();
    await p.emulateMedia({
      colorScheme: width === 390 || width === 1440 ? "dark" : "light",
    });
    for (const route of [
      "home",
      "spending",
      "category/0",
      "places",
      "revenue",
      "tax",
      "projects",
    ]) {
      await p.evaluate((v) => (location.hash = v), route);
      await p.waitForTimeout(120);
      const delta = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (delta > 1) bad.push({ width, route, delta });
      if ([320, 390, 768, 1440].includes(width) && route === "home") {
        await p.waitForTimeout(600);
        await p.screenshot({ path: ".test/layout-" + width + ".png" });
      }
    }
  }
  console.log(bad);
  assert.equal(bad.length, 0);
} finally {
  await browser.close();
}
