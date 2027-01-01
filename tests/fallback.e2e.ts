import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

const COLLECT_ERRORS = () => {
  const store = window as unknown as { __errors: string[] };
  store.__errors = [];
  const original = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    store.__errors.push(args.map((value) => String(value)).join(" "));
    original(...args);
  };
  window.addEventListener("error", (event) => {
    store.__errors.push(event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    store.__errors.push(String((event as PromiseRejectionEvent).reason));
  });
};

test.describe("reduced motion and WebGL fallbacks", () => {
  test("shows the crisp 2D field and static story when reduced motion is requested", async ({
    app,
    browser,
    screen,
  }) => {
    await browser.addInitScript(COLLECT_ERRORS);
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/");

    const field = screen.getByTestId("r100-field");
    await expect(field).toHaveAttribute("data-dial", "2d");
    await expect(screen.getByTestId("split-total")).toHaveAttribute(
      "aria-label",
      "Learning and culture: R19.75 of every R100",
    );
    await expect(screen.getByTestId("story-static")).toBeVisible();
    await expect(screen.getByTestId("story")).toHaveCount(0);
    await expect(screen.getByTestId("capsules")).toBeVisible();
    await expect(screen.getByTestId("pulse-timeline")).toBeVisible();

    assert.equal(
      await browser.evaluate(
        () =>
          Boolean(document.querySelector(".split-2d")) &&
          !document.querySelector(".split-stage canvas"),
      ),
      true,
    );

    await screen.getByRole("button", { name: "Next category" }).click();
    await expect(screen.getByTestId("split-total")).toHaveAttribute(
      "aria-label",
      "Social development: R16.73 of every R100",
    );

    const errors = await browser.evaluate(
      () => (window as unknown as { __errors: string[] }).__errors,
    );
    assert.deepEqual(errors, [], "reduced-motion fallback logs no console errors");
  });

  test("falls back to 2D when WebGL is unavailable", async ({ app, browser, screen }) => {
    await browser.addInitScript(COLLECT_ERRORS);
    await browser.addInitScript(
      "const original = HTMLCanvasElement.prototype.getContext;" +
        "HTMLCanvasElement.prototype.getContext = function (type, ...args) {" +
        "if (String(type).startsWith('webgl')) return null;" +
        "return original.call(this, type, ...args); };",
    );
    await app.open("/");

    await expect(screen.getByTestId("r100-field")).toHaveAttribute("data-dial", "2d");
    await expect(screen.getByTestId("split-total")).toHaveAttribute(
      "aria-label",
      "Learning and culture: R19.75 of every R100",
    );
    assert.equal(
      await browser.evaluate(
        () =>
          Boolean(document.querySelector(".split-2d")) &&
          !document.querySelector(".split-stage canvas"),
      ),
      true,
    );
    const errors = await browser.evaluate(
      () => (window as unknown as { __errors: string[] }).__errors,
    );
    assert.deepEqual(errors, []);
  });
});
