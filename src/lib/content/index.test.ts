import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getEntries, getEntry } from "./index";

let root: string;

function write(file: string, { slug, date = "2025-01-01", body = "Body" }: Record<string, string>) {
  fs.writeFileSync(
    path.join(root, "content", "work", file),
    `---\ntitle: ${slug}\nslug: ${slug}\ndate: "${date}"\nupdatedDate: "${date}"\ndescription: d\n---\n\n${body}\n`,
  );
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "content-test-"));
  fs.mkdirSync(path.join(root, "content", "work"), { recursive: true });
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(root, { recursive: true, force: true });
});

describe("getEntries", () => {
  it("returns the validated entries of a collection, newest first", () => {
    write("a.mdx", { slug: "middle", date: "2024-06-01" });
    write("b.md", { slug: "new", date: "2025-01-01", body: "New body" });
    write("c.mdx", { slug: "old", date: "2024-01-01" });

    const entries = getEntries("work");

    expect(entries.map((entry) => entry.slug)).toEqual(["new", "middle", "old"]);
    expect(entries[0]).toMatchObject({ title: "new", category: "Others", body: "New body" });
  });

  it("orders entries of the same day by slug", () => {
    for (const slug of ["b", "c", "a"]) write(`${slug}.mdx`, { slug });

    expect(getEntries("work").map((entry) => entry.slug)).toEqual(["c", "b", "a"]);
  });

  it("ignores files that are not articles", () => {
    fs.writeFileSync(path.join(root, "content", "work", ".DS_Store"), "");

    expect(getEntries("work")).toEqual([]);
  });

  it("returns nothing for a collection without a directory", () => {
    expect(getEntries("blog")).toEqual([]);
  });

  it("stops at an article with invalid frontmatter", () => {
    fs.writeFileSync(path.join(root, "content", "work", "bad.mdx"), "---\ntitle: Bad\n---\n");

    expect(() => getEntries("work")).toThrow();
  });
});

describe("getEntry", () => {
  it("finds one entry by its slug", () => {
    write("target.mdx", { slug: "target" });

    expect(getEntry("work", "target")?.title).toBe("target");
    expect(getEntry("work", "missing")).toBeUndefined();
  });
});
