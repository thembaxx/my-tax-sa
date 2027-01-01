import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("places", () => {
  test("drills from a province to a metro with coverage, provenance and a clear dock", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#places");
    await expect(screen.getByRole("heading", { name: "Places", level: 2 })).toBeVisible();
    await expect(screen.getByText("Data coverage")).toHaveCount(9);
    await expect(screen.getByRole("link", { name: "vulekamali" })).toHaveCount(9);
    await expect(screen.getByRole("link", { name: "eTenders OCDS" })).toHaveCount(9);

    await screen.getByRole("button", { name: /^Gauteng/ }).click();
    await expect(screen.getByRole("dialog")).toBeVisible();
    await expect(screen.getByRole("heading", { name: "Gauteng", level: 2 })).toBeVisible();
    await expect(screen.getByRole("dialog").getByText("Data coverage").first()).toBeVisible();

    await screen.getByRole("button", { name: /City of Johannesburg/ }).click();
    await expect(
      screen.getByRole("heading", { name: "City of Johannesburg", level: 2 }),
    ).toBeVisible();
    await expect(
      screen.getByRole("heading", { name: "Spending categories", level: 3 }),
    ).toBeVisible();
    await expect(screen.getByRole("heading", { name: "Recent tenders", level: 3 })).toBeVisible();
    await expect(screen.getByRole("link", { name: "vulekamali" })).toHaveAttribute(
      "href",
      "https://vulekamali.gov.za/",
    );
    await expect(screen.getByRole("link", { name: "eTenders OCDS" })).toHaveAttribute(
      "href",
      "https://data.etenders.gov.za/",
    );

    await screen.getByRole("button", { name: "Close" }).click();
    await expect(screen.getByRole("dialog")).toBeHidden();

    const layout = await browser.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement;
      root.scrollTop = root.scrollHeight;
      const dock = document.querySelector(".dock")!.getBoundingClientRect();
      const last = document.querySelector(".view")!.lastElementChild!.getBoundingClientRect();
      return {
        gap: dock.top - last.bottom,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    assert.ok(layout.gap >= 8, `content sits ${layout.gap}px above the dock`);
    assert.ok(layout.overflow <= 1, `page overflows horizontally by ${layout.overflow}px`);
  });
});
