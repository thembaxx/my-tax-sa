import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("spending", () => {
  test("scrubs categories, breaks overspent capsules and clears the dock", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/");

    await screen.getByRole("button", { name: "Open app" }).click();
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();

    const health = screen.getByRole("button", { name: "Health R11.63" });
    await health.click();

    await expect(health).toHaveAttribute("aria-pressed", "true");
    await expect(screen.getByRole("heading", { name: "Health", level: 3 })).toBeVisible();
    await expect(screen.getByRole("article").getByText("R11.63", { exact: true })).toBeVisible();
    await expect(screen.getByRole("button", { name: "Explore details" })).toBeVisible();
    await expect(screen.getByRole("button", { name: /actual against/ })).toHaveCount(10);

    const general = screen.getByRole("button", { name: /^General public services:/ });
    await general.click();

    await expect(general).toHaveAttribute("aria-pressed", "true");
    await expect(general).toHaveAttribute("data-over", "true");
    await expect(screen.getByRole("status")).toContainText("General public services");
    await expect(screen.getByRole("status")).toContainText("R21,002.5m over plan");

    const capsule = await browser.evaluate(() => {
      const col = document.querySelector('.capsule-col[data-over="true"]');
      const fill = col?.querySelector(".capsule-fill");
      const sleeve = col?.querySelector(".capsule-sleeve");
      const bar = document.querySelector(".capsule-track");
      return {
        over: document.querySelectorAll('.capsule-col[data-over="true"]').length,
        fill: fill ? getComputedStyle(fill).backgroundImage : "",
        fillTop: fill?.getBoundingClientRect().top ?? 0,
        sleeveTop: sleeve?.getBoundingClientRect().top ?? 0,
        trackRadius: bar ? getComputedStyle(bar).borderRadius : "",
      };
    });

    assert.ok(capsule.over >= 1, "at least one category overspends its plan");
    assert.match(capsule.fill, /245, 158, 11|255, 90, 44/, "overspend shifts to amber / orange");
    assert.ok(
      capsule.fillTop < capsule.sleeveTop,
      `overspent capsule (${capsule.fillTop}) rises past the sleeve lip (${capsule.sleeveTop})`,
    );
    assert.match(capsule.trackRadius, /999px|pill/);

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
