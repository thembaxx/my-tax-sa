import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
for (const engine of [chromium, webkit]) {
  const b = await engine.launch(
    engine === chromium
      ? { args: ["--enable-unsafe-swiftshader"] }
      : { executablePath: process.env.TEST_WEBKIT },
  );
  try {
    const context = await b.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 250));
    });
    await p.goto("http://localhost:4173/");
    await p.waitForTimeout(1300);
    const button = (name) => p.getByRole("button", { name, exact: true });
    await button("Explore spending").click();
    await p.getByRole("heading", { name: "Spending" }).waitFor();
    await p.waitForTimeout(900);
    await p.locator(".row").filter({ hasText: "Health" }).click();
    await button("Explore details").click();
    await p.getByText("R11.63", { exact: true }).waitFor();
    await button("Ask").click();
    await button("Health spending").click();
    await p.locator(".convo p").filter({ hasText: "11.63" }).waitFor();
    await button("Close").click();
    await button("My tax").last().click();
    await p.getByLabel("Gross salary").fill("25000");
    await p.getByText("R21,441.88").waitFor();
    await button("See where my tax goes").click();
    await p.getByText("R3,381.00", { exact: true }).waitFor();
    await button("Places").click();
    await p.waitForTimeout(500);
    await p.screenshot({ path: ".test/places.png" });
    await p.getByRole("searchbox").fill("Franschhoek");
    await p.locator("button.row").filter({ hasText: "Stellenbosch" }).click();
    await p.getByText(/Audited total expenditure/).waitFor();
    await button("Save").click();
    await button("Tax collected").click();
    await p.getByText("R2.01 trillion").waitFor();
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.getByText("R2.01 trillion").waitFor();
    await button("My tax").last().click();
    assert.equal(await p.getByLabel("Gross salary").inputValue(), "");
    await button("Try R25,000 a month").click();
    await p.getByText("R21,441.88").waitFor();
    assert.deepEqual(errors, []);
    console.log(engine.name(), "journey passed");
  } finally {
    await b.close();
  }
}
