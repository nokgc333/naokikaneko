import { test, expect, paths, openForm, fillForm } from "./support";

test.use({ viewport: { width: 375, height: 812 } });
for (const path of paths) {
  test(`phone fits ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(1);
  });
}

test("phone navigation reaches about", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL("/about");
});

test("phone contact fits and submits", async ({ page }) => {
  await openForm(page);
  await fillForm(page);
  const submit = page.getByRole("button", { name: "送信", exact: true });
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport();
  const box = await submit.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  await submit.click();
  await expect(page.getByRole("status")).toHaveText("送信しました");
});
