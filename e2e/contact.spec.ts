import { randomUUID } from "node:crypto";
import { test, expect, openForm, fillForm, showErrors, valid } from "./support";

test("empty form shows errors without sending", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/contact", (route) => {
    calls++;
    return route.fulfill({ json: { ok: true } });
  });
  await openForm(page);
  await showErrors(page);
  expect(calls).toBe(0);
});
for (const status of [200, 429]) {
  test(`form handles ${status}`, async ({ page }) => {
    let submitted: unknown;
    await page.route("**/api/contact", (route) => {
      submitted = route.request().postDataJSON();
      return route.fulfill({
        status,
        json: status === 200 ? { ok: true } : { error: "リクエストが多すぎます" },
      });
    });
    await openForm(page);
    await fillForm(page);
    await page.getByRole("button", { name: "送信", exact: true }).click();
    if (status === 200) await expect(page.getByRole("status")).toHaveText("送信しました");
    else {
      await expect(page.getByRole("alert").filter({ hasText: "送信に失敗" })).toHaveText(
        "送信に失敗しました。時間をおいて再度お試しください。",
      );
      await expect(page.getByLabel("本文")).toHaveValue(valid.message);
    }
    expect(submitted).toEqual({ ...valid, honeypot: "" });
  });
}

test("contact closes", async ({ page }) => {
  await openForm(page);
  await page.getByRole("button", { name: "閉じる" }).click();
  await expect(page.getByRole("button", { name: "お問い合わせを開く" })).toBeVisible();
  await expect(page.getByLabel("本文")).toHaveCount(0);
});

for (const [name, data, status] of [
  ["honeypot", { ...valid, honeypot: "bot-filled" }, 200],
  ["malformed JSON", Buffer.from("{not json"), 400],
  ["oversized body", { ...valid, message: "a".repeat(20_000) }, 413],
  ["invalid fields", { ...valid, email: "nope" }, 422],
] as const) {
  test(`API handles ${name}`, async ({ request }) => {
    const response = await request.post("/api/contact", {
      headers: { "x-forwarded-for": randomUUID(), "content-type": "application/json" },
      data,
    });
    expect(response.status()).toBe(status);
    if (status === 200) expect(await response.json()).toEqual({ ok: true });
    else expect(await response.json()).toHaveProperty("error");
  });
}

test("API limits the sixth request per client", async ({ request }) => {
  const headers = { "x-forwarded-for": randomUUID() };
  for (let index = 0; index < 6; index++) {
    const response = await request.post("/api/contact", {
      headers,
      data: { ...valid, honeypot: "bot-filled" },
    });
    expect(response.status()).toBe(index < 5 ? 200 : 429);
    if (index < 5) expect(await response.json()).toEqual({ ok: true });
    else expect(await response.json()).toHaveProperty("error");
  }
});
