import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("native chrome, settings and ask", () => {
  test("uses an icon-only dock with fill active state and grouped settings", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#spending");
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();

    const nav = screen.getByRole("navigation", { name: "Primary" });
    const dockWeight = (label: string) =>
      browser.evaluate(
        (wanted) =>
          document
            .querySelector(`.dock-item[aria-label="${wanted}"] svg`)
            ?.getAttribute("data-weight") ?? null,
        label,
      );
    const labels = ["Spending", "Places", "Collected", "My Tax"];
    for (const label of labels) {
      const button = nav.getByRole("button", { name: label, exact: true });
      await expect(button).toBeVisible();
      const info = await browser.evaluate((wanted) => {
        const node = document.querySelector(`.dock-item[aria-label="${wanted}"]`);
        if (!node) return null;
        const rect = node.getBoundingClientRect();
        return {
          text: node.textContent?.trim() ?? "",
          weight: node.querySelector("svg")?.getAttribute("data-weight"),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      }, label);
      assert.ok(info, `${label} dock item exists`);
      assert.equal(info.text, "", `${label} dock item is icon-only`);
      assert.ok(info.weight === "fill" || info.weight === "regular");
      assert.ok(Math.abs(info.width - info.height) < 60);
      assert.ok(info.height >= 44, "dock target meets touch size");
    }
    await expect(nav.getByRole("button", { name: "Spending", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    assert.equal(await dockWeight("Spending"), "fill");
    assert.equal(await dockWeight("Places"), "regular");

    await nav.getByRole("button", { name: "Places", exact: true }).click();
    await expect(screen.getByRole("heading", { name: "Places", level: 2 })).toBeVisible();
    assert.equal(await dockWeight("Places"), "fill");
    assert.equal(await dockWeight("Spending"), "regular");

    const topbarButtons = await browser.evaluate(() =>
      [...document.querySelectorAll(".topbar .icon-button")].map((node) => {
        const rect = node.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      }),
    );
    assert.ok(topbarButtons.length >= 2);
    for (const rect of topbarButtons) {
      assert.equal(rect.width, 40);
      assert.equal(rect.height, 40);
    }

    await screen.getByRole("button", { name: "Settings" }).click();
    const dialog = screen.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Settings", level: 2 })).toBeVisible();
    for (const group of ["Preferences", "Data & Sources", "Privacy & About"]) {
      await expect(dialog.getByText(group, { exact: true })).toBeVisible();
    }
    for (const row of [
      "Appearance",
      "Default Fiscal Year",
      "Number Format",
      "Coverage & Freshness",
      "vulekamali",
      "eTenders OCDS (ocds-9t57fa)",
      "Stats SA",
      "Offline Cache",
      "Local-Only Tax Calculator",
      "About My Tax SA",
      "App Version",
    ]) {
      await expect(dialog.getByText(row, { exact: true }).first()).toBeVisible();
    }

    await dialog.getByRole("tab", { name: "Paper Light" }).click();
    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "light");
    await dialog.getByRole("tab", { name: "Ink Dark" }).click();
    await expect(screen.getByTestId("app")).toHaveAttribute("data-theme", "dark");

    await dialog.getByRole("combobox", { name: "Number Format" }).click();
    await screen.getByRole("option", { name: "Exact" }).click();
    assert.equal(
      await browser.evaluate(() => {
        const prefs = JSON.parse(localStorage.getItem("my-tax-sa-prefs") ?? "{}");
        return prefs.numberFormat;
      }),
      "exact",
    );

    await dialog.getByRole("combobox", { name: "Default Fiscal Year" }).click();
    await screen.getByRole("option", { name: "2027/28" }).click();
    await expect(dialog.getByRole("combobox", { name: "Default Fiscal Year" })).toContainText(
      "2027/28",
    );

    const tabs = await browser.evaluate(() =>
      [...document.querySelectorAll(".tabs-trigger")].map((tab) => {
        const rect = tab.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      }),
    );
    assert.equal(new Set(tabs.map((tab) => tab.height)).size, 1);
    for (const tab of tabs) assert.equal(tab.height, 36);

    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(screen.getByRole("dialog")).toBeHidden();

    await nav.getByRole("button", { name: "Spending", exact: true }).click();
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();
    const chipHeights = await browser.evaluate(() =>
      [...document.querySelectorAll(".scrub-chip")].map((chip) =>
        Math.round(chip.getBoundingClientRect().height),
      ),
    );
    assert.ok(chipHeights.length > 2);
    assert.equal(new Set(chipHeights).size, 1);
    assert.equal(chipHeights[0], 40);
    const formControls = await browser.evaluate(() => {
      const button = document.querySelector(".scrub-chip");
      const explore = document.querySelector(".category-card .button");
      return {
        explore: Math.round(explore?.getBoundingClientRect().height ?? 0),
        buttonRule: button ? getComputedStyle(button).height : "",
      };
    });
    assert.equal(formControls.explore, 40);
    assert.equal(formControls.buttonRule, "40px");

    await screen.getByRole("button", { name: "Explore details" }).click();
    const detail = screen.getByRole("dialog");
    await expect(detail).toBeVisible();
    await expect(detail.getByText("R552,200,000,000")).toBeVisible();
    await detail.getByRole("button", { name: "Close" }).click();
    await expect(detail).toBeHidden();
  });

  test("switches budget year and province from the centered title dropdowns", async ({
    app,
    browser,
    screen,
  }) => {
    await app.open("/#spending");
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();
    await expect(screen.getByRole("button", { name: "Budget year 2026/27" })).toBeVisible();
    await screen.getByRole("button", { name: "Budget year 2026/27" }).click();
    await screen.getByRole("button", { name: /2027\/28 estimate/ }).click();
    await expect(screen.getByRole("button", { name: "Budget year 2027/28" })).toBeVisible();
    await expect(screen.getByRole("button", { name: "Learning and culture R19.95" })).toBeVisible();

    await screen
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Places", exact: true })
      .click();
    await expect(screen.getByRole("heading", { name: "Places", level: 2 })).toBeVisible();
    await screen.getByRole("button", { name: "National, viewing Eastern Cape" }).click();
    await screen.getByRole("button", { name: "Gauteng", exact: true }).click();
    await expect(screen.getByRole("button", { name: "National, viewing Gauteng" })).toBeVisible();
    await expect(screen.getByRole("heading", { name: "Gauteng at a glance" })).toBeVisible();
    assert.ok(
      await browser.evaluate(() =>
        document
          .querySelector(".place-card.is-active .place-card-title")
          ?.textContent?.includes("Gauteng"),
      ),
    );
    assert.ok(
      await browser.evaluate(async () => {
        const deadline = Date.now() + 3000;
        while (Date.now() < deadline) {
          const deck = document.querySelector(".place-deck");
          if (deck && deck.scrollLeft > 200) return true;
          await new Promise((resolve) => setTimeout(resolve, 80));
        }
        return false;
      }),
    );

    await screen.getByRole("button", { name: "Back to overview" }).click();
    await expect(
      screen.getByRole("heading", { name: "Where does your R100 go?", level: 1 }),
    ).toBeVisible();
  });

  test("opens the mobile chat sheet above the dock, cites sources and keeps input local", async ({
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

    await app.open("/#spending");
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();

    const chatDock = screen.getByTestId("chat-dock");
    const dock = screen.getByRole("navigation", { name: "Primary" });
    await expect(chatDock).toBeVisible();
    const geometry = await browser.evaluate(() => {
      const composer = document.querySelector(".chat-dock")!.getBoundingClientRect();
      const dockRect = document.querySelector(".dock")!.getBoundingClientRect();
      const input = document.querySelector(".chat-input")!.getBoundingClientRect();
      const send = document.querySelector(".chat-send")!.getBoundingClientRect();
      return {
        composer: { top: composer.top, bottom: composer.bottom, height: composer.height },
        dock: { top: dockRect.top, bottom: dockRect.bottom, height: dockRect.height },
        inputHeight: input.height,
        send: { width: send.width, height: send.height },
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    assert.ok(geometry.composer.height >= 44 && geometry.composer.height <= 52);
    assert.ok(geometry.inputHeight >= 36);
    assert.equal(geometry.send.width, 40);
    assert.equal(geometry.send.height, 40);
    assert.ok(
      geometry.composer.bottom <= geometry.dock.top,
      `chat bar (${geometry.composer.bottom}) sits above dock (${geometry.dock.top})`,
    );
    assert.ok(geometry.overflow <= 1);

    const input = screen.getByLabel("Ask where your R100 goes");
    await input.fill("How much of R100 goes to Health?");
    await input.press("Enter");

    const dialog = screen.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Ask My Tax SA", level: 2 })).toBeVisible();
    await expect(dialog.getByTestId("chat-question")).toContainText(
      "How much of R100 goes to Health?",
    );
    await expect(dialog.getByTestId("chat-answer")).toContainText(
      "Health takes R11.63 of every R100 in the 2026/27 original plan.",
    );
    await expect(dialog.getByRole("link", { name: "2026 Budget Review" })).toHaveAttribute(
      "href",
      /archive\.treasury\.gov\.za/,
    );
    await expect(dialog.getByRole("link", { name: "vulekamali" })).toBeVisible();

    const sheetGeometry = await browser.evaluate(() => {
      const sheet = document.querySelector(".chat-sheet")!.getBoundingClientRect();
      return {
        top: sheet.top,
        bottom: sheet.bottom,
        viewport: window.innerHeight,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    assert.ok(sheetGeometry.top >= 0);
    assert.ok(sheetGeometry.bottom <= sheetGeometry.viewport + 1);
    assert.ok(sheetGeometry.overflow <= 1);

    const leaked = requests.filter(
      (request) =>
        request.method !== "GET" ||
        /Health|how%20much|how much/i.test(request.url + " " + (request.body ?? "")),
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
    assert.equal(/Health|how much/i.test(stored), false, "questions never reach storage");

    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(dock.getByRole("button", { name: "My Tax", exact: true })).toBeVisible();
  });

  test("respects reduced motion for streamed chat answers", async ({ app, browser, screen }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/#spending");
    await screen.getByLabel("Ask where your R100 goes").fill("Tell me about Gauteng");
    await screen.getByLabel("Ask where your R100 goes").press("Enter");
    const answer = screen.getByTestId("chat-answer");
    await expect(answer).toContainText("Gauteng had R283,327 million");
    await expect(answer).toContainText("personal income tax assessed for 2024/25");
    assert.equal(await browser.evaluate(() => document.querySelectorAll(".chat-caret").length), 0);
    await expect(screen.getByRole("link", { name: "SARS Tax Statistics 2026" })).toBeVisible();
  });

  test("keeps dark theme text at WCAG AA contrast", async ({ app, browser, screen }) => {
    await app.open("/#spending");
    await expect(screen.getByRole("heading", { name: "Spending", level: 2 })).toBeVisible();
    await screen.getByRole("button", { name: "Settings" }).click();
    await expect(screen.getByRole("dialog")).toBeVisible();

    const results = await browser.evaluate(() => {
      const parse = (value: string) => {
        const match = value.match(/rgba?\(([^)]+)\)/);
        if (!match) return [0, 0, 0, 0];
        const parts = match[1]
          .split(/[,\s/]+/)
          .filter(Boolean)
          .map(Number);
        return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
      };
      const lum = ([r, g, b]: number[]) => {
        const channel = (value: number) => {
          const v = value / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const ratio = (a: number[], b: number[]) => {
        const l1 = lum(a);
        const l2 = lum(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const backgroundOf = (node: Element) => {
        const layers: number[][] = [];
        let current: Element | null = node;
        while (current) {
          const color = parse(getComputedStyle(current).backgroundColor);
          if (color[3] > 0) layers.push(color);
          current = current.parentElement;
        }
        let rgb = [255, 255, 255];
        for (let i = layers.length - 1; i >= 0; i -= 1) {
          const [r, g, b, a] = layers[i];
          rgb = [r * a + rgb[0] * (1 - a), g * a + rgb[1] * (1 - a), b * a + rgb[2] * (1 - a)];
        }
        return rgb;
      };
      const targets = [
        ".view-lede",
        ".scrub-chip:not(.is-active) .scrub-name",
        ".scrub-chip:not(.is-active) .scrub-value",
        ".category-detail",
        ".category-share .currency",
        ".category-share .fraction",
        ".dock-item:not(.is-active)",
        ".chat-input",
        ".topbar-context",
        ".settings-copy small",
        ".settings-group-title",
        ".tabs-trigger[data-state='inactive']",
        ".settings-value",
      ];
      return targets.map((selector) => {
        const node = document.querySelector(selector);
        if (!node) return { selector, missing: true, contrast: 0 };
        const style = getComputedStyle(node);
        const fg = parse(style.color);
        const bg = backgroundOf(node);
        const effective = [fg[0], fg[1], fg[2]];
        return {
          selector,
          missing: false,
          color: style.color,
          opacity: Number(style.opacity),
          contrast: Number(ratio(effective, bg).toFixed(2)),
        };
      });
    });

    for (const result of results) {
      assert.equal(result.missing, false, `${result.selector} is present`);
      assert.equal(result.opacity, 1, `${result.selector} has no muted opacity`);
      assert.ok(
        result.contrast >= 4.5,
        `${result.selector} contrast ${result.contrast} on ${result.color}`,
      );
    }
  });
});
