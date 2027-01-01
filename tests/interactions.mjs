import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const by = (name) => p.getByRole("button", { name, exact: true });
  await p.goto("http://localhost:4173/");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("treasury-v1") || "null")?.municipal.rows.length >= 246,
  );
  await by("Next category").click();
  await p.locator(".read").getByText("Social development").waitFor();
  await by("Previous category").click();
  await by("Light theme").click();
  await p.waitForTimeout(600);
  await p.screenshot({ path: ".test/light.png" });
  await by("Dark theme").click();
  await p.goto("http://localhost:4173/#places");
  await by("Next province").click();
  await p.locator(".provinceTitle").getByText("Eastern Cape", { exact: false }).waitFor();
  await p.waitForTimeout(650);
  await p.screenshot({ path: ".test/deck.png" });
  await p.goto("http://localhost:4173/#category/3");
  await p.waitForTimeout(700);
  await p.screenshot({ path: ".test/health.png" });
  await p.getByRole("combobox", { name: "Budget period" }).click();
  await p.getByRole("option", { name: "2027/28 estimate" }).click();
  await p.getByText("R323.9 bn", { exact: true }).waitFor();
  await p.goto("http://localhost:4173/#revenue");
  await p.waitForTimeout(800);
  await p.screenshot({ path: ".test/revenue.png", fullPage: true });
  await p.goto("http://localhost:4173/#sources");
  await p.route("**/api/v1/release", (r) => r.abort());
  await by("Check for updates").click();
  await by("Try again").waitFor();
  await p.unroute("**/api/v1/release");
  await by("Try again").click();
  await by("Check for updates").waitFor();
  assert.deepEqual(errors, []);
  console.log("Release, category, province, theme, estimate and recovery checks passed");
} finally {
  await browser.close();
}
