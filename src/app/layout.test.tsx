import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import RootLayout from "./layout";

it("marks the document as Japanese and renders the page inside the body", () => {
  const html = renderToStaticMarkup(<RootLayout params={Promise.resolve({})}>page</RootLayout>);

  expect(html).toContain('<html lang="ja">');
  expect(html).toContain("<body>page</body>");
});
