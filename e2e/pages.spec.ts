import { workCategories } from "../src/lib/content/work-categories";
import { test, expect, entries, missing } from "./support";

for (const [path, collection, slug] of [
  ["/", "work", "pipeboard"],
  ["/blog", "blog", "mdx-markdown-differences"],
] as const) {
  test(`${collection} filters and opens details`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: collection === "work" ? "Work" : "Blog", exact: true }),
    ).toBeVisible();
    const cards = page.locator(`main a[href^="/${collection}/"]`);
    const all = entries(collection);
    const tabs = page.getByRole("navigation", { name: "カテゴリ" }).getByRole("button");
    const categories = ["All", ...workCategories];
    await expect(tabs).toHaveText(categories);
    for (const category of categories) {
      await page.getByRole("button", { name: category, exact: true }).click();
      await expect(page.getByRole("button", { name: category, exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      const expected = all
        .filter((entry) => category === "All" || entry.category === category)
        .map((entry) => entry.path)
        .sort();
      await expect
        .poll(async () =>
          (
            await cards.evaluateAll((links) => links.map((link) => link.getAttribute("href")))
          ).sort(),
        )
        .toEqual(expected);
    }
    await page.getByRole("button", { name: "All", exact: true }).click();
    const card = page.locator(`main a[href="/${collection}/${slug}"]`);
    const title = await card.getByRole("heading").innerText();
    await card.click();
    await expect(page).toHaveURL(`/${collection}/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });
}

test("blog changes layout and date order", async ({ page }) => {
  await page.goto("/blog");
  const cards = page.locator('main a[href^="/blog/"]');
  const dates = cards.locator("time");
  const newest = entries("blog")
    .map((entry) => String(entry.date))
    .sort()
    .reverse();
  await expect(dates).toHaveText(newest);
  const original = await cards.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  for (const [name, display] of [
    ["リスト表示", "flex"],
    ["グリッド表示", "grid"],
  ]) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: name === "リスト表示" ? "グリッド表示" : "リスト表示" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(cards.first().locator("..")).toHaveCSS("display", display);
    await expect(cards).toHaveCount(newest.length);
  }
  await page.getByRole("button", { name: "新しい順" }).click();
  await expect(page.getByRole("button", { name: "古い順" })).toBeVisible();
  await expect(dates).toHaveText([...newest].reverse());
  await expect
    .poll(() => cards.evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual([...original].reverse());
  await page.getByRole("button", { name: "古い順" }).click();
  await expect(dates).toHaveText(newest);
});

test("contents links reach headings only on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/blog/mdx-markdown-differences");
  const toc = page.getByRole("navigation", { name: "目次" });
  await expect(toc).toBeVisible();
  const link = toc.getByRole("link").first();
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^#.+/);
  await link.click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe(href);
  await expect(page.locator(`[id=${JSON.stringify(href!.slice(1))}]`)).toBeInViewport();
  await page.setViewportSize({ width: 800, height: 900 });
  await expect(toc).toBeHidden();
});

test("about shows the profile", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: /naoki kaneko/i })).toBeVisible();
});
for (const path of [missing, "/work/unknown-slug"]) {
  test(`404 returns home from ${path}`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await page.getByRole("link", { name: "トップに戻る" }).click();
    await expect(page).toHaveURL("/");
  });
}
for (const path of ["/admin", "/admin/", "/admin/index.html"]) {
  test(`admin serves ${path}`, async ({ page, request }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page).toHaveTitle("Content Manager");
    await expect(page).toHaveURL(path === "/admin/" ? "/admin" : path);
    await expect(page.locator('link[rel="cms-config-url"]')).toHaveAttribute(
      "href",
      "/admin/config.yml",
    );
    expect((await request.get("/admin/config.yml")).status()).toBe(200);
  });
}
