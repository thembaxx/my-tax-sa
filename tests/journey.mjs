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
    const button = (name) => p.getByRole("button", { name, exact: true });
    const dock = (name) =>
      p.getByRole("navigation", { name: "Primary" }).getByRole("button", { name, exact: true });

    await p.goto(process.env.TEST_ORIGIN ?? "http://localhost:4173/");
    await p.getByRole("heading", { name: "Where does your R100 go?" }).waitFor();
    await button("Open app").click();
    await p.getByRole("heading", { name: "Spending" }).waitFor();

    await button("Health R11.63").click();
    await p.getByRole("heading", { name: "Health", level: 2 }).waitFor();
    await button("Explore details").click();
    await p.getByRole("heading", { name: "Health over time" }).waitFor();
    await button("Close").click();
    await p.getByRole("button", { name: /General public services:/ }).click();
    await p.getByRole("status").getByText("R21,002.5m over plan").waitFor();

    await dock("My Tax").click();
    await p.getByRole("heading", { name: "My Tax" }).waitFor();
    await p.getByLabel("Monthly salary").fill("25000");
    await p.getByTestId("takehome").waitFor();
    assert.equal((await p.getByTestId("takehome").textContent())?.trim(), "R21,441.88");
    assert.equal(
      await p.evaluate(() =>
        JSON.stringify({ href: location.href, ...localStorage, ...sessionStorage }).includes(
          "25000",
        ),
      ),
      false,
    );

    await dock("Places").click();
    await p.getByRole("heading", { name: "Places" }).waitFor();
    await p.getByRole("button", { name: /^Gauteng/ }).click();
    await p.getByRole("dialog").waitFor();
    await p.getByRole("button", { name: /City of Johannesburg/ }).click();
    await p.getByRole("heading", { name: "City of Johannesburg" }).waitFor();
    assert.equal(
      await p.getByRole("dialog").getByRole("link", { name: "vulekamali" }).getAttribute("href"),
      "https://vulekamali.gov.za/",
    );
    await button("Close").click();
    await p.getByRole("dialog").waitFor({ state: "hidden" });

    await dock("Collected").click();
    await p.getByRole("heading", { name: "Collected" }).waitFor();
    await p.locator(".collected-total").waitFor();
    assert.match(await p.locator(".collected-total").textContent(), /2,010,340/);

    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.getByRole("heading", { name: "Collected" }).waitFor();
    await p.locator(".collected-total").waitFor();

    await dock("My Tax").click();
    await p.getByRole("heading", { name: "My Tax" }).waitFor();
    assert.equal(await p.getByLabel("Monthly salary").inputValue(), "");
    await p.getByLabel("Monthly salary").fill("25000");
    assert.equal((await p.getByTestId("takehome").textContent())?.trim(), "R21,441.88");
    assert.deepEqual(errors, []);
    console.log(engine.name(), "journey passed");
  } finally {
    await b.close();
  }
}
