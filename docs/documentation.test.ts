// @vitest-environment node
import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { contentFrontmatterSchema } from "@/lib/content/schema";
import { workCategories } from "@/lib/content/work-categories";
import { loadContactMailEnv, loadGithubOAuthEnv } from "@/lib/env";

const root = path.resolve(__dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf-8");
const records = fs.readdirSync(__dirname + "/adr").map((file) => `docs/adr/${file}`);
const documents = [...fs.readdirSync(root).filter((file) => file.endsWith(".md")), ...records];

function missingVariables(): string[] {
  return [loadContactMailEnv({}), loadGithubOAuthEnv({})].flatMap((result) =>
    result.ok ? [] : result.missing,
  );
}

describe.each(["README.md", "README.ja.md"])("%s", (file) => {
  const readme = read(file);

  it("lists every npm script", () => {
    const scripts = Object.keys(JSON.parse(read("package.json")).scripts);
    expect(scripts.filter((name) => !readme.includes(`\`npm run ${name}\``))).toEqual([]);
  });

  it("lists every environment variable", () => {
    const names = missingVariables();
    expect(names).toHaveLength(5);
    expect(names.filter((name) => !readme.includes(`| \`${name}\` |`))).toEqual([]);
  });

  it("links every design record", () => {
    expect(records.filter((record) => !readme.includes(`](${record})`))).toEqual([]);
  });
});

it("gives both READMEs the same headings, tables, lists and links in the same order", () => {
  const outline = (file: string) =>
    [...read(file).matchAll(/^#+ |^\||^- |^```\w*|\]\((?!README)[^)]+\)/gm)].map(([mark]) => mark);
  expect(outline("README.md").length).toBeGreaterThan(50);
  expect(outline("README.ja.md")).toEqual(outline("README.md"));
});

it("explains every field and category in the content guide", () => {
  const guide = read("CONTENT_GUIDE.md");
  const terms = [...Object.keys(contentFrontmatterSchema.shape), ...workCategories];
  expect(terms.filter((term) => !guide.includes(`\`${term}\``))).toEqual([]);
});

it("links only to files that exist", () => {
  const links = documents.flatMap((file) =>
    [...read(file).matchAll(/\]\((?!https?:|#)([^)#]+)/g)].map(([, link]) => ({ file, link })),
  );
  expect(links.length).toBeGreaterThan(20);
  expect(
    links.filter(({ file, link }) => !fs.existsSync(path.join(root, path.dirname(file), link))),
  ).toEqual([]);
});
