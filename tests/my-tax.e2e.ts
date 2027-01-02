import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("my tax", () => {
  test("estimates take-home and repacks the R100 without sending data", async ({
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

    await expect(screen.getByRole("heading", { name: "My Tax", level: 1 })).toBeVisible();
    await expect(screen.getByText(/Private estimate/)).toBeVisible();

    await screen.getByLabel("Monthly salary").fill("25000");

    await expect(screen.getByTestId("paye")).toContainText("3,381.00");
    await expect(screen.getByTestId("uif")).toContainText("177.12");
    await expect(screen.getByTestId("takehome")).toContainText("21,441.88");
    await expect(screen.getByText(/Private by default/)).toBeVisible();

    await expect(screen.getByTestId("my-tax-repack")).toBeVisible();
    await expect(screen.getByTestId("repack-value-income")).toContainText("R39");
    await expect(screen.getByTestId("repack-value-vat")).toContainText("R25");
    await expect(screen.getByTestId("repack-value-other")).toContainText("R36");
    await expect(screen.getByTestId("repack-total")).toContainText("100 × R1 = R100");

    const before = await browser.evaluate(() => ({
      tiles: document.querySelectorAll(".repack-tile").length,
      income: document.querySelectorAll('.repack-tile[data-bucket="income"]').length,
    }));
    assert.equal(before.tiles, 100);
    assert.equal(before.income, 39);

    const income = screen.getByTestId("repack-slider-income");
    await income.focus();
    await income.press("End");

    await expect(screen.getByTestId("repack-value-income")).toContainText("R57");
    await expect(screen.getByTestId("repack-value-vat")).toContainText("R18");
    await expect(screen.getByTestId("repack-value-other")).toContainText("R25");
    await expect(screen.getByTestId("repack-total")).toContainText("100 × R1 = R100");
    await expect(income).toHaveAttribute("aria-valuetext", "57 rand of every R100, 57 percent");

    const after = await browser.evaluate(() => ({
      tiles: document.querySelectorAll(".repack-tile").length,
      income: document.querySelectorAll('.repack-tile[data-bucket="income"]').length,
      vat: document.querySelectorAll('.repack-tile[data-bucket="vat"]').length,
      other: document.querySelectorAll('.repack-tile[data-bucket="other"]').length,
    }));
    assert.deepEqual(after, { tiles: 100, income: 57, vat: 18, other: 25 });

    const leaked = requests.filter(
      (request) =>
        request.method !== "GET" ||
        /25000|25,000|salary|repack/i.test(request.url + " " + (request.body ?? "")),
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

  test("clamps medical aid members to the range the estimate uses", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#my-tax");
    await screen.getByLabel("Monthly salary").fill("25000");
    const members = screen.getByLabel("Medical aid members");
    const memberCount = () =>
      browser.evaluate(
        () => (document.querySelector("#members") as HTMLInputElement | null)?.value ?? "",
      );
    await members.fill("99");
    await expect.poll(memberCount).toBe("15");
    await expect(screen.getByText(/Between 0 and 15 members is used/)).toBeVisible();
    await members.fill("-4");
    await expect.poll(memberCount).toBe("0");
  });
});
