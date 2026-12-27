import { describe, expect, it } from "vitest";
import * as image from "./opengraph-image";
import * as twitter from "./twitter-image";

describe("sharing image of the site", () => {
  it("gives both networks the same image and description", () => {
    expect(image).toMatchObject({
      alt: "naokikaneko.com",
      size: { width: 1200, height: 630 },
      contentType: "image/png",
    });
    expect({ ...twitter }).toEqual({ ...image });
  });
});
