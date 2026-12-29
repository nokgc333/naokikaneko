import { test, expect, entries } from "./support";

test("skip link appears on Tab and focuses main", async ({ page }) => {
  await page.goto("/about");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  const box = await skip.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeLessThanOrEqual(1);
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  expect((await skip.boundingBox())!.width).toBeGreaterThan(1);
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("keyboard focus has an outline", async ({ page }) => {
  await page.goto("/about");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const outline = await page.locator(":focus").evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  expect(outline.style).toBe("solid");
  expect(outline.width).toBeGreaterThanOrEqual(2);
});

test("keyboard submits contact", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "お問い合わせを開く" }).focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("個人・法人名").focus();
  for (const text of ["Taro Yamada", "taro@example.com", "Hello from the keyboard"]) {
    await page.keyboard.type(text);
    await page.keyboard.press("Tab");
  }
  await expect(page.getByRole("button", { name: "送信", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("送信しました");
});

test("keyboard operates category and views", async ({ page }) => {
  await page.goto("/blog");
  for (const name of ["リスト表示", "グリッド表示", "Tool", "All"]) {
    const button = page.getByRole("button", { name, exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    if (name === "Tool" || name === "All") {
      const shown = entries("blog").filter((entry) => name === "All" || entry.category === name);
      await expect(page.locator('main a[href^="/blog/"]')).toHaveCount(shown.length);
    }
  }
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`motion respects ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const duration = await page
      .locator("a.group img")
      .first()
      .evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration));
    if (reducedMotion === "reduce") expect(duration).toBeLessThan(0.01);
    else expect(duration).toBeGreaterThan(0.1);
  });
}
