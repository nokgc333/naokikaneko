import { test, expect, paths, missing, showErrors } from "./support";

const headers = {
  "x-frame-options": /^DENY$/,
  "x-content-type-options": /^nosniff$/,
  "referrer-policy": /^strict-origin-when-cross-origin$/,
  "strict-transport-security": /^max-age=[1-9]\d*(?:;|$)/,
  "permissions-policy": /camera=\(\)/,
  "content-security-policy": /default-src 'self'/,
};
for (const path of [
  ...paths,
  missing,
  "/images/placeholder.svg",
  "/api/contact",
  "/admin",
  "/admin/index.html",
]) {
  test(`headers on ${path}`, async ({ request }) => {
    const response =
      path === "/api/contact"
        ? await request.post(path, { headers: { "x-forwarded-for": "headers-api" }, data: {} })
        : await request.get(path);
    expect(response.status()).toBe(path === missing ? 404 : path === "/api/contact" ? 422 : 200);
    const actual = response.headers();
    expect(actual["x-powered-by"]).toBeUndefined();
    for (const [name, value] of Object.entries(headers)) {
      if (path.startsWith("/admin")) expect(actual[name]).toBeUndefined();
      else expect(actual[name], name).toMatch(value);
    }
    if (!path.startsWith("/admin")) {
      for (const directive of ["frame-ancestors 'none'", "object-src 'none'"])
        expect(actual["content-security-policy"]).toContain(directive);
      expect(actual["content-security-policy"]).not.toContain("'unsafe-eval'");
    }
  });
}
test("headers on a path that only starts like the content manager", async ({ request }) => {
  const response = await request.get("/administrator");
  expect(response.status()).toBe(404);
  for (const [name, value] of Object.entries(headers))
    expect(response.headers()[name], name).toMatch(value);
});
for (const path of [...paths, missing]) {
  test(`CSP permits page and form on ${path}`, async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (/Content Security Policy|Refused to|violates.*directive/i.test(message.text()))
        violations.push(message.text());
    });
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(violations).toEqual([]);
    await page.getByRole("button", { name: "お問い合わせを開く" }).click();
    await expect(page.getByLabel("本文")).toBeVisible();
    expect(violations).toEqual([]);
    await showErrors(page);
    expect(violations).toEqual([]);
  });
}
