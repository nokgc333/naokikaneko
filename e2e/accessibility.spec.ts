import AxeBuilder from "@axe-core/playwright";
import { test, expect, paths, missing, openForm, showErrors } from "./support";
import type { Page } from "@playwright/test";

async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(
    result.violations.map((item) => `${item.id}: ${item.help} (${item.nodes.length})`),
  ).toEqual([]);
}
for (const path of [...paths, missing]) {
  test(`accessible page ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await audit(page);
  });
}
for (const width of [1280, 375]) {
  test(`accessible form at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    if (width === 375) {
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "Work", exact: true })).toBeVisible();
      await audit(page);
    }
    await openForm(page);
    await audit(page);
    await showErrors(page);
    await audit(page);
  });
}
