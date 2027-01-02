import assert from "node:assert/strict";
import { expect } from "e2e";
import { test } from "@e2e-dev/web";

test.describe("ask honesty and navigation", () => {
  test("answers about municipalities and admits names it has no figures for", async ({
    app,
    screen,
  }) => {
    await app.open("/#spending");
    const composer = screen.getByTestId("chat-dock").getByLabel("Ask where your R100 goes");
    await composer.fill("What is the budget for Cape Town?");
    await composer.press("Enter");
    const dialog = screen.getByRole("dialog");
    const input = dialog.getByLabel("Ask where your R100 goes");
    const answer = () => dialog.getByTestId("chat-answer").last();

    await expect(answer()).toContainText("Data coverage is Full");
    const cape = (await answer().textContent()) ?? "";
    assert.match(cape, /Cape Town \(Western Cape\) has audited spending/);
    assert.match(cape, /R58,313\.9 million/);
    assert.doesNotMatch(cape, /three largest shares/);

    await input.fill("How much does Durban spend?");
    await input.press("Enter");
    await expect(answer()).toContainText("eThekwini (KwaZulu-Natal) has audited spending");
    await expect(answer()).toContainText("Data coverage is Full");
    const durban = (await answer().textContent()) ?? "";
    assert.match(durban, /R55,488\.7 million/);

    await input.fill("Is Eskom in the budget?");
    await input.press("Enter");
    await expect(answer()).toContainText("I only answer from the downloaded budget");
    const eskom = (await answer().textContent()) ?? "";
    assert.doesNotMatch(eskom, /three largest shares/);
  });

  test("answers a category inside a province question, two categories and Afrikaans", async ({
    app,
    screen,
  }) => {
    await app.open("/#spending");
    const composer = screen.getByTestId("chat-dock").getByLabel("Ask where your R100 goes");
    await composer.fill("How much is spent on health in Gauteng?");
    await composer.press("Enter");
    const dialog = screen.getByRole("dialog");
    const input = dialog.getByLabel("Ask where your R100 goes");
    const answer = () => dialog.getByTestId("chat-answer").last();

    await expect(answer()).toContainText("Provincial spending is not split by department here");
    const gauteng = (await answer().textContent()) ?? "";
    assert.match(gauteng, /Gauteng had R283,327/);
    assert.match(gauteng, /Health is R11\.63 of every R100/);

    await input.fill("Compare health and education");
    await input.press("Enter");
    await expect(answer()).toContainText("These are planned national shares");
    const both = (await answer().textContent()) ?? "";
    assert.match(both, /Health takes R11\.63, while Learning and culture takes R19\.75/);

    await input.fill("hoeveel gaan na gesondheid");
    await input.press("Enter");
    await expect(answer()).toContainText("Public hospitals, clinics");
    const afrikaans = (await answer().textContent()) ?? "";
    assert.match(afrikaans, /Health takes R11\.63 of every R100/);
  });

  test("illustrates a salary question on device and links to My Tax", async ({ app, screen }) => {
    await app.open("/#spending");
    const composer = screen.getByTestId("chat-dock").getByLabel("Ask where your R100 goes");
    await composer.fill("What tax do I pay on R40,000 a month?");
    await composer.press("Enter");
    const dialog = screen.getByRole("dialog");
    const answer = dialog.getByTestId("chat-answer").last();
    await expect(answer).toContainText("PAYE R7,684.75");
    await expect(answer).toContainText("take-home R32,138.13");
    await dialog.getByRole("link", { name: "Open My Tax" }).click();
    await expect(dialog).toBeHidden();
    await expect(screen.getByRole("heading", { name: "My Tax", level: 1 })).toBeVisible();
  });
});
