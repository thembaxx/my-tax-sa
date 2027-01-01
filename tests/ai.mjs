import { chromium } from "playwright";
const b = await chromium.launch();
try {
  const p = await b.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (msg) => console.log(msg.text().slice(0, 160)));
  p.on("response", (r) => {
    if (r.status() >= 400 || r.url().includes("engine/"))
      console.log(r.status(), r.url().split("?")[0].slice(0, 120));
  });
  p.on("requestfailed", (r) =>
    console.log(r.url().split("?")[0].slice(0, 100), r.failure()?.errorText),
  );
  await p.goto("http://localhost:4173/#sources");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.getByText("Ask", { exact: true }).click();
  await p.getByText("AI & voices").click();
  for (const offline of [false, true]) {
    await p.context().setOffline(offline);
    if (offline) {
      await p.reload();
      await p.getByText("Ask", { exact: true }).click();
      await p.getByText("AI & voices").click();
    }
    console.log("OFFLINE", offline);
    for (const label of ["MiniLM", "Emma"]) {
      const button = p.getByRole("button", { name: new RegExp(label) });
      await button.click();
      await p.waitForTimeout(600);
      await p.getByRole("status").filter({ hasNotText: "Preparing" }).waitFor({ timeout: 120000 });
      if (!(await button.innerText()).includes(label === "Emma" ? "Preview" : "Enabled"))
        throw Error("Model failed " + label);
      console.log(await button.innerText(), await p.getByRole("status").innerText());
    }
  }
} finally {
  await b.close();
}
