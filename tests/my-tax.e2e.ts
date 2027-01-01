import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("my tax", () => {
  test("estimates take-home accurately without sending salary data", async ({
    app,
    browser,
    screen,
  }) => {
    const requests: { url: string; method: string; body?: string }[] = [];
    await browser.route("**/*", async (route) => {
      requests.push({
        url: route.request.url,
        method: route.request.method,
        body: route.request.postData,
      });
      await route.continue();
    });

    await app.open("/#my-tax");
    await expect(screen.getByRole("heading", { name: "My Tax", level: 2 })).toBeVisible();
    await expect(screen.getByText("Private estimate · 2026/27 tax year")).toBeVisible();

    await screen.getByLabel("Monthly salary").fill("25000");

    await expect(screen.getByTestId("paye")).toContainText("3,381.00");
    await expect(screen.getByTestId("uif")).toContainText("177.12");
    await expect(screen.getByTestId("takehome")).toContainText("21,441.88");
    await expect(screen.getByText(/Private by default/)).toBeVisible();

    const leaked = requests.filter(
      (request) =>
        request.method !== "GET" ||
        /25000|25,000|salary/i.test(request.url + " " + (request.body ?? "")),
    );
    assert.deepEqual(leaked, []);
    const stored = await browser.evaluate(() =>
      JSON.stringify({
        url: location.href,
        cookies: document.cookie,
        local: { ...localStorage },
        session: { ...sessionStorage },
      }),
    );
    assert.equal(/25000|25,000/.test(stored), false, "salary never reaches URL or storage");
  });
});
