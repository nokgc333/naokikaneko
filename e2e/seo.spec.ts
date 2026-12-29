import { test, expect, paths, entries, missing } from "./support";

const origin = "https://naokikaneko.com";
for (const path of paths) {
  test(`metadata and social image on ${path}`, async ({ page, request }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/\S+/);
    for (const selector of ['meta[name="description"]', 'meta[property="og:title"]']) {
      await expect(page.locator(selector)).toHaveAttribute("content", /\S+/);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      origin + (path === "/" ? "" : path),
    );
    const image = page.locator('meta[property="og:image"]');
    await expect(image).toHaveAttribute("content", /^https?:\/\/[^/]+\/(.+\/)?opengraph-image/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    const url = new URL((await image.getAttribute("content"))!);
    const response = await request.get(url.pathname + url.search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (text) => JSON.parse(text),
    );
    expect(data.map((item) => item["@type"])).toEqual(
      expect.arrayContaining(["WebSite", "Person"]),
    );
    if (path.startsWith("/blog/")) {
      const post = data.find((item) => item["@type"] === "BlogPosting");
      expect(post).toMatchObject({ url: origin + path, inLanguage: "ja" });
      expect(post.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(post.headline);
      expect(post.headline).toMatch(/\S+/);
    }
    if (path.startsWith("/work/")) {
      expect(data.find((item) => item["@type"] === "CreativeWork")).toMatchObject({
        name: "pipeboard",
        url: origin + path,
      });
    }
  });
}

test("crawler files cover every published URL", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /admin");
  expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(urls.sort()).toEqual(
    [
      "",
      "/about",
      "/blog",
      ...entries("work").map((entry) => entry.path),
      ...entries("blog").map((entry) => entry.path),
    ]
      .map((path) => origin + path)
      .sort(),
  );
  for (const url of urls)
    expect((await request.get(new URL(url).pathname)).status(), url).toBe(200);
});

test("icons and manifest are served and linked", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#ffffff");
  for (const [rel, path] of [
    ["apple-touch-icon", "/apple-icon"],
    ["manifest", "/manifest.webmanifest"],
  ]) {
    const link = page.locator(`link[rel="${rel}"]`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", new RegExp(`^${path.replace(".", "\\.")}`));
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    if (rel === "manifest") expect((await response.json()).short_name).toBe("NAOKI KANEKO");
    else expect(response.headers()["content-type"]).toBe("image/png");
  }
  const image = await request.get("/opengraph-image");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("404 forbids indexing", async ({ page }) => {
  expect((await page.goto(missing))?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});
