import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("landing and theme", () => {
  test("opens in Ink with the R100 Split Field and toggles to Paper", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/");

    await expect(
      screen.getByRole("heading", { name: "Where does your R100 go?", level: 1 }),
    ).toBeVisible();
    await expect(screen.getByRole("button", { name: "Open app" })).toBeVisible();
    await expect(screen.getByTestId("r100-field")).toBeVisible();
    await expect(screen.getByTestId("split-total")).toHaveAttribute(
      "aria-label",
      "Learning and culture: R19.75 of every R100",
    );
    await expect(screen.getByRole("button", { name: "Learning and culture R19.75" })).toBeVisible();
    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "dark");

    assert.equal(
      await browser.evaluate(
        () => getComputedStyle(document.querySelector(".app")!).backgroundColor,
      ),
      "rgb(0, 0, 0)",
    );

    await expect(screen.getByRole("button", { name: /Switch to (light|dark) theme/ })).toHaveCount(
      0,
    );

    await screen.getByRole("button", { name: "Settings" }).click();
    const dialog = screen.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Settings", level: 2 })).toBeVisible();
    await expect(dialog.getByText("Preferences")).toBeVisible();
    await dialog.getByRole("tab", { name: "Paper Light" }).click();

    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "light");
    assert.equal(
      await browser.evaluate(
        () => getComputedStyle(document.querySelector(".app")!).backgroundColor,
      ),
      "rgb(238, 235, 228)",
    );
    assert.equal(await browser.evaluate(() => localStorage.getItem("my-tax-sa-theme")), "light");

    await dialog.getByRole("tab", { name: "Ink Dark" }).click();
    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "dark");
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(screen.getByRole("dialog")).toBeHidden();
  });

  test("scrubs the 2D field across tiles and updates the tabular readout", async ({
    app,
    browser,
    screen,
  }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/");

    const field = screen.getByTestId("r100-field");
    await expect(field).toHaveAttribute("data-dial", "2d");
    const total = screen.getByTestId("split-total");
    await expect(total).toHaveAttribute("aria-label", "Learning and culture: R19.75 of every R100");

    const points = await browser.evaluate(() => {
      document
        .querySelector(".split-stage")!
        .scrollIntoView({ block: "center", behavior: "instant" });
      const tile = (cat: number) => {
        const rect = document
          .querySelector(`.split-tile[data-cat="${cat}"]`)!
          .getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      return { from: tile(3), to: tile(5) };
    });

    await browser.mouse.move(points.from.x, points.from.y);
    await browser.mouse.down();
    await browser.mouse.move(points.to.x, points.to.y);
    await browser.mouse.up();

    await expect(total).toHaveAttribute("aria-label", "Economic development: R10.63 of every R100");
    await expect(
      screen.getByRole("button", { name: "Economic development R10.63" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("uses Geist with serif display figures and interactive revenue lollipops", async ({
    app,
    browser,
    screen,
  }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/");

    const type = await browser.evaluate(() => {
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      return {
        body: style("body").fontFamily,
        heading: style("h1").fontFamily,
        readout: style(".split-readout").fontFamily,
        readoutNumeric: style(".split-readout").fontVariantNumeric,
        capsuleValue: style(".capsule-value").fontFamily,
      };
    });
    assert.match(type.body, /Geist/);
    assert.match(type.heading, /Instrument Serif/);
    assert.match(type.readout, /Instrument Serif/);
    assert.match(type.readoutNumeric, /lining-nums/);
    assert.doesNotMatch(type.capsuleValue, /Mono/);

    const vat = screen.getByRole("button", {
      name: /^VAT: R500,587 million, 24\.9% of collections$/,
    });
    await expect(screen.getByTestId("revenue-lollipops")).toBeVisible();
    await vat.click();
    await expect(vat).toHaveAttribute("aria-pressed", "true");
    assert.match(
      await browser.evaluate(() => document.querySelector(".lollipop-copy")?.textContent ?? ""),
      /VAT contributes 24\.9% of every R100/,
    );

    const width = await browser.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      heroDisplay: getComputedStyle(document.querySelector(".hero-r")!).display,
    }));
    assert.ok(width.scroll <= width.client, "landing has no horizontal overflow at 390 px");
    assert.equal(width.heroDisplay, "inline");
  });

  test("advances the three-stage scroll story as the page scrolls", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/");
    const story = screen.getByTestId("story");
    await expect(story).toHaveAttribute("data-phase", "capsule");

    const scrollToStory = (fraction: number) =>
      browser.evaluate((value) => {
        const el = document.querySelector('[data-testid="story"]') as HTMLElement;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * value);
      }, fraction);

    await scrollToStory(0.52);
    await expect(story).toHaveAttribute("data-phase", "pulse");
    await scrollToStory(0.84);
    await expect(story).toHaveAttribute("data-phase", "revenue");
    await expect(screen.getByTestId("story-revenue")).toBeVisible();
  });
});
