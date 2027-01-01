import { chromium } from "playwright";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  await p.goto("http://localhost:4173/");
  for (const [width, height] of [
    [1366, 820],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(1700);
    console.log(await p.title(), await p.locator("canvas").count());
    await p.screenshot({ path: ".test/" + width + ".png" });
  }
  await p.getByRole("button", { name: "Explore spending" }).click();
  await p.waitForTimeout(1000);
  await p.screenshot({ path: ".test/app.png" });
} finally {
  await browser.close();
}
