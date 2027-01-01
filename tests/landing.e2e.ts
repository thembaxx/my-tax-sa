import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("landing and theme", () => {
  test("opens in Ink with the R100 hero and toggles to Paper", async ({ app, browser, screen }) => {
    await app.open("/");

    await expect(
      screen.getByRole("heading", { name: "Where does your R100 go?", level: 1 }),
    ).toBeVisible();
    await expect(screen.getByRole("button", { name: "Open app" })).toBeVisible();
    await expect(screen.getByTestId("r100-dial")).toBeVisible();
    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "dark");

    assert.equal(
      await browser.evaluate(
        () => getComputedStyle(document.querySelector(".app")!).backgroundColor,
      ),
      "rgb(0, 0, 0)",
    );

    await screen.getByRole("button", { name: "Switch to light theme" }).click();

    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "light");
    assert.equal(
      await browser.evaluate(
        () => getComputedStyle(document.querySelector(".app")!).backgroundColor,
      ),
      "rgb(238, 235, 228)",
    );
    await expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  });
});
