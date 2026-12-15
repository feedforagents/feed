import { expect, it } from "vitest";
import { formatFullTimestamp } from "../src/web/types.ts";

it("a full timestamp outside the Date range reads as empty, not NaN", () => {
  expect(formatFullTimestamp(9e15)).toBe("");
});
