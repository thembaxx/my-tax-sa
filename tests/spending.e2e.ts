import { test, expect } from "e2e";
test("Explore a rand share", async ({ app, screen }) => {
  await app.open("/");
  await screen.getByRole("button", { name: "Explore spending" }).click();
  await expect(screen.getByRole("heading", { name: "Spending" })).toBeVisible();
  await screen.getByRole("button", { name: /Health R11.63/ }).click();
  await expect(screen.getByRole("button", { name: "Explore details" })).toBeVisible();
});
