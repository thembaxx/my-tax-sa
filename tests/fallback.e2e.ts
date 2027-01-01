import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("dial fallback", () => {
  test("shows the crisp 2D dial when reduced motion is requested", async ({
    app,
    browser,
    screen,
  }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/");

    await expect(screen.getByTestId("r100-dial")).toHaveAttribute("data-dial", "2d");
    await expect(screen.getByText("Learning and culture")).toBeVisible();
    await expect(screen.getByText("R19.75", { exact: true })).toBeVisible();
    assert.equal(
      await browser.evaluate(
        () =>
          Boolean(document.querySelector(".dial-2d")) &&
          !document.querySelector(".dial-canvas canvas"),
      ),
      true,
    );

    await screen.getByRole("button", { name: "Next category" }).click();
    await expect(screen.getByText("Social development")).toBeVisible();
    await expect(screen.getByText("R16.73", { exact: true })).toBeVisible();
  });

  test("falls back to 2D when WebGL is unavailable", async ({ app, browser, screen }) => {
    await browser.addInitScript(
      "const original = HTMLCanvasElement.prototype.getContext;" +
        "HTMLCanvasElement.prototype.getContext = function (type, ...args) {" +
        "if (String(type).startsWith('webgl')) return null;" +
        "return original.call(this, type, ...args); };",
    );
    await app.open("/");

    await expect(screen.getByTestId("r100-dial")).toHaveAttribute("data-dial", "2d");
    assert.equal(
      await browser.evaluate(
        () =>
          Boolean(document.querySelector(".dial-2d")) &&
          !document.querySelector(".dial-canvas canvas"),
      ),
      true,
    );
  });
});
