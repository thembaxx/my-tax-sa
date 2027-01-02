import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const width of [390, 1280, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: true,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(20000);
    await p.goto("http://localhost:4173/#spending");
    const sheet = p.getByRole("dialog");
    const caption = p.locator(".budget-caption");
    const shot = async (name) => {
      await p.waitForTimeout(750);
      await p.screenshot({ path: ".test/" + name + width + ".png" });
      assert(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    };
    await caption.tap();
    await sheet.waitFor();
    assert.equal(await sheet.locator("a").count(), 3);
    assert.match(await sheet.innerText(), /October adjustments/);
    await shot("edition");
    await p.keyboard.press("Escape");
    await sheet.waitFor({ state: "hidden" });
    await p.getByRole("button", { name: "Health R11.63" }).tap();
    await p.getByRole("button", { name: "Explore details" }).tap();
    await sheet.waitFor();
    await shot("years");
    await sheet.getByRole("button", { name: /2025\/26 revised estimate/ }).tap();
    await sheet.waitFor({ state: "hidden" });
    assert.match(await caption.textContent(), /revised estimate/);
    await p.getByRole("heading", { name: "Health", exact: true }).waitFor();
    await p.context().setOffline(true);
    await caption.tap();
    await sheet.waitFor();
    assert.match(await sheet.innerText(), /March statement/);
    await p.keyboard.press("Escape");
    await sheet.waitFor({ state: "hidden" });
    const input = p.getByLabel("Ask where your R100 goes");
    await input.fill("How much was spent on Health in 2025/26?");
    await input.press("Enter");
    const reply = sheet.getByTestId("chat-answer");
    await reply.filter({ hasText: "plan or estimate" }).waitFor();
    const answer = await reply.innerText();
    assert.match(answer, /plan or estimate/);
    assert.doesNotMatch(answer, /Health takes/);
    await p.close();
    console.log("Edition checks passed", width);
  }
} finally {
  await browser.close();
}
