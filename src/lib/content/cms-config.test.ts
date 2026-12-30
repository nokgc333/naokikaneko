import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/seo/site";
import { contentFrontmatterSchema } from "./schema";
import { workCategories } from "./work-categories";

const config = fs.readFileSync(path.join(process.cwd(), "public/admin/config.yml"), "utf-8");

function collection(name: string): string {
  const start = config.indexOf(`  - name: "${name}"\n`);
  const next = config.indexOf('\n  - name: "', start + 1);
  return start === -1 ? "" : config.slice(start, next === -1 ? undefined : next);
}

const setting = (name: string) => new RegExp(`^\\s*${name}:\\s*"?([^"\\s]+)`, "m").exec(config)?.[1];

// The editor drops front matter it does not know when it saves, so a missing field loses data.
describe.each(["work", "blog"])("content manager settings for %s", (name) => {
  it("offer exactly the fields of the content schema and the body", () => {
    const fields = [...collection(name).matchAll(/- \{ name: "([A-Za-z]+)"/g)].map((m) => m[1]);

    expect(fields.toSorted()).toEqual(
      [...Object.keys(contentFrontmatterSchema.shape), "body"].toSorted(),
    );
  });

  it("offer exactly the known categories", () => {
    const options = /name: "category".*options: \[([^\]]*)\]/.exec(collection(name))?.[1] ?? "";

    expect(options.split(", ")).toEqual(workCategories.map((category) => `"${category}"`));
  });

  it("save to the folder the site reads", () => {
    expect(collection(name)).toContain(`folder: "content/${name}"`);
  });
});

describe("content manager page", () => {
  it("loads one exact version of the editor and lets the browser verify it", () => {
    const html = fs.readFileSync(path.join(process.cwd(), "public/admin/index.html"), "utf-8");
    const scripts = [...new DOMParser().parseFromString(html, "text/html").scripts];

    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toMatch(/^https:\/\/unpkg\.com\/decap-cms@\d+\.\d+\.\d+\/dist\//);
    expect(scripts[0].getAttribute("integrity")).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
    expect(scripts[0].getAttribute("crossorigin")).toBe("anonymous");
  });
});

describe("content manager settings", () => {
  it("log in through the site's own origin, so the popup can answer the editor", () => {
    expect(setting("base_url")).toBe(SITE_URL);
    expect(setting("auth_endpoint")).toBe("api/decap-oauth/auth");
  });

  it("store uploaded images where the content check looks for them", () => {
    expect(setting("media_folder")).toBe("public/images/uploads");
    expect(setting("public_folder")).toBe("/images/uploads");
  });
});
