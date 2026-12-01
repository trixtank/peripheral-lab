import { expect, test } from "@playwright/test";
import { TESTS } from "../../src/lib/tests.js";

test("the menu drawer navigates between tests on a phone", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /navigation/i }).click();
  await page.getByRole("link", { name: "Dead pixels" }).click();
  await expect(page).toHaveURL(/\/dead-pixel-test\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dead pixel test");
});

test("no page scrolls sideways at phone width", async ({ page }) => {
  for (const path of ["/", ...TESTS.map((test) => test.path)]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
