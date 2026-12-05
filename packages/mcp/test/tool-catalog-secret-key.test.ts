import { describe, expect, test } from "vitest";
import { findForbiddenSecretKey } from "../src/tool-catalog.ts";

describe("findForbiddenSecretKey", () => {
  test("reports the first forbidden key in depth-first order with its path", () => {
    expect(findForbiddenSecretKey({ a: { phone: "x" }, otp: "y" })).toBe("a.phone");
    expect(findForbiddenSecretKey({ items: [{ ok: 1 }, { sms_code: "y" }] })).toBe("items[1].sms_code");
    expect(findForbiddenSecretKey({ nested: { deep: [1, 2, 3] } })).toBeUndefined();
  });

  test("finds a forbidden key at the bottom of deeply nested arguments instead of overflowing the stack", () => {
    const depth = 20000;
    const text = '{"a":'.repeat(depth) + '{"phone":"x"}' + "}".repeat(depth);
    const parsed: unknown = JSON.parse(text);
    expect(findForbiddenSecretKey(parsed)).toBe(`${"a.".repeat(depth)}phone`);
  });

  test("accepts deeply nested arguments with no forbidden key", () => {
    const depth = 20000;
    const text = '{"a":'.repeat(depth) + "1" + "}".repeat(depth);
    const parsed: unknown = JSON.parse(text);
    expect(findForbiddenSecretKey(parsed)).toBeUndefined();
  });
});
