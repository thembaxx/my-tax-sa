import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("spending", () => {
  test("scrubs categories and highlights capsule totals", async ({ app, screen }) => {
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
    await expect(screen.getByRole("status")).toContainText("General public services");
    await expect(screen.getByRole("status")).toContainText("R21,002.5m over plan");
  });
});
