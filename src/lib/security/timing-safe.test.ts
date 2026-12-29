import { describe, expect, it } from "vitest";
import { safeEqual } from "./timing-safe";

describe("safeEqual", () => {
  it.each([
    ["the same text", "abc-123", "abc-123"],
    ["multi-byte text", "日本語", "日本語"],
    ["two empty strings", "", ""],
  ])("accepts %s", (_, left, right) => {
    expect(safeEqual(left, right)).toBe(true);
  });

  it.each([
    ["one different character", "abc-123", "abc-124"],
    ["one different multi-byte character", "日本語", "日本誤"],
    ["a value that only starts like the other", "state", "state-with-a-suffix"],
    ["a value padded with zero bytes", "abc", "abc\u0000"],
    ["an empty value", "", "x"],
  ])("rejects %s, in either order", (_, left, right) => {
    expect(safeEqual(left, right)).toBe(false);
    expect(safeEqual(right, left)).toBe(false);
  });
});
