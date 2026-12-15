import { expect, it } from "vitest";
import { num } from "../src/web/types.ts";

it("read a thousands-separated numeric string as the number it names", () => {
  expect(num("1,234", 0)).toBe(1234);
  expect(num("12,345.67", 0)).toBe(12345.67);
  expect(num("-1,000", 0)).toBe(-1000);
  expect(num("1,23", 7)).toBe(7);
});
