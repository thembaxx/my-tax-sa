import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("places", () => {
  test("morphs the carousel into a sticky rail and opens places with coverage", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#places");

    await expect(screen.getByRole("heading", { name: "Places", level: 1 })).toBeVisible();
    await expect(screen.getByTestId("province-rail")).toHaveAttribute("data-visible", "false");
    const deck = screen.getByRole("region", { name: "Province carousel" });
    await expect(deck.getByText("Data coverage")).toHaveCount(9);
    await expect(screen.getByRole("link", { name: "vulekamali" })).toHaveCount(9);
    await expect(screen.getByRole("link", { name: "eTenders OCDS" })).toHaveCount(9);
    await expect(screen.getByRole("button", { name: /^Gauteng.*Data coverage/ })).toBeVisible();

    await screen.getByRole("button", { name: /^Gauteng/ }).click();
    const dialog = screen.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(screen.getByRole("heading", { name: "Gauteng", level: 2 })).toBeVisible();
    await expect(dialog.getByText("Data coverage").first()).toBeVisible();

    await dialog.getByRole("button", { name: /City of Johannesburg/ }).click();
    await expect(
      screen.getByRole("heading", { name: "City of Johannesburg", level: 2 }),
    ).toBeVisible();
    await expect(
      screen.getByRole("heading", { name: "Spending categories", level: 3 }),
    ).toBeVisible();
    await expect(
      screen.getByRole("heading", { name: "National contracts", level: 3 }),
    ).toBeVisible();
    await expect(dialog.getByRole("link", { name: "vulekamali" })).toHaveAttribute(
      "href",
      "https://vulekamali.gov.za/",
    );
    await expect(dialog.getByRole("link", { name: "eTenders OCDS" })).toHaveAttribute(
      "href",
      "https://data.etenders.gov.za/",
    );

    await screen.getByRole("button", { name: "Close" }).click();
    await expect(screen.getByRole("dialog")).toBeHidden();

    await browser.evaluate(() => {
      document
        .querySelector(".rail-sentinel")!
        .scrollIntoView({ block: "start", behavior: "instant" });
      window.scrollBy({ top: 160, behavior: "instant" });
    });

    const rail = screen.getByTestId("province-rail");
    await expect(rail).toHaveAttribute("data-visible", "true");
    await expect(screen.getByRole("navigation", { name: "Province navigation" })).toBeVisible();
    await expect(screen.getByRole("button", { name: /^Jump to / })).toHaveCount(9);

    const railLayout = await browser.evaluate(() => {
      const bar = document.querySelector(".place-rail-bar")!.getBoundingClientRect();
      const focus = document.querySelector(".province-focus.is-rail");
      const current = document.querySelector(".rail-dot.is-active");
      return {
        top: bar.top,
        height: bar.height,
        pinned: Boolean(focus),
        current: Boolean(current),
        dots: document.querySelectorAll(".rail-dot").length,
      };
    });
    assert.ok(railLayout.top >= 50 && railLayout.top <= 80, `rail rests at ${railLayout.top}px`);
    assert.ok(railLayout.height > 24, "rail has a compact bar");
    assert.equal(railLayout.pinned, true, "active focus morphs into the rail");
    assert.equal(railLayout.current, true);
    assert.equal(railLayout.dots, 9);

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

  test("filters the municipality list and closes the sheet on Back", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#places");
    await expect(screen.getByRole("heading", { name: "Places", level: 1 })).toBeVisible();
    await screen.getByRole("button", { name: /^Gauteng/ }).click();
    const dialog = screen.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const search = dialog.getByRole("searchbox", { name: "Search municipalities in Gauteng" });
    await search.fill("Ekurhuleni");
    await expect(dialog.getByRole("button", { name: /Ekurhuleni/ })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /City of Johannesburg/ })).toHaveCount(0);
    await search.fill("Nowhere Town");
    await expect(dialog.getByText(/No municipality matches/)).toBeVisible();
    await browser.evaluate(() => history.back());
    await expect(dialog).toBeHidden();
    await expect(screen.getByRole("heading", { name: "Places", level: 1 })).toBeVisible();
  });
});
