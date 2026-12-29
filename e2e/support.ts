import { test as base, expect, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import matter from "gray-matter";

/** Every page test runs offline: other hosts are blocked and the contact API is answered here. */
export const test = base.extend({
  page: async ({ page }, providePage) => {
    await page.route("**/*", (route) =>
      new URL(route.request().url()).hostname === "localhost" ? route.continue() : route.abort(),
    );
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );
    await providePage(page);
  },
});
export { expect };

export const paths = ["/", "/about", "/blog", "/blog/mdx-markdown-differences", "/work/pipeboard"];
export const missing = "/this-page-does-not-exist";
export const valid = {
  name: "Taro Yamada",
  email: "taro@example.com",
  message: "Hello from the end-to-end test",
};

/** Reads the article files, so publishing one never breaks a test. */
export function entries(collection: "work" | "blog") {
  return readdirSync(`content/${collection}`)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => {
      const { data } = matter(readFileSync(`content/${collection}/${file}`, "utf8"));
      return {
        category: String(data.category),
        date: String(data.date),
        path: `/${collection}/${file.replace(/\.mdx?$/, "")}`,
      };
    });
}

export async function openForm(page: Page, path = "/about") {
  await page.goto(path);
  await page.getByRole("button", { name: "お問い合わせを開く" }).click();
  await expect(page.getByRole("button", { name: "閉じる" })).toBeVisible();
  await expect(page.getByLabel("本文")).toBeVisible();
}

export async function fillForm(page: Page) {
  for (const [label, value] of [
    ["個人・法人名", valid.name],
    ["メールアドレス", valid.email],
    ["本文", valid.message],
  ]) {
    await page.getByLabel(label).fill(value);
  }
}

/** Submits the open form empty and waits for all three messages. */
export async function showErrors(page: Page) {
  await page.getByRole("button", { name: "送信", exact: true }).click();
  for (const label of ["個人・法人名", "メールアドレス", "本文"]) {
    await expect(page.getByLabel(label)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel(label)).toHaveAccessibleDescription(/入力してください/);
  }
  await expect(page.getByText("個人・法人名を入力してください")).toBeVisible();
  await expect(page.getByText("本文を入力してください")).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "入力してください" })).toHaveCount(3);
}
