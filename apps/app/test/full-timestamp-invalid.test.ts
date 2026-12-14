import { expect, it } from "vitest";
import { formatFullTimestamp } from "../src/web/types.ts";

it("a full timestamp past the end of the calendar is blank, not NaN", () => {
  expect(formatFullTimestamp(8.64e15 + 1)).toBe("");
  expect(formatFullTimestamp(1e20)).toBe("");
  expect(formatFullTimestamp(Date.UTC(2026, 0, 2, 3, 4))).toMatch(/^\d{1,2}:\d{2} [AP]M \u00b7 [A-Z][a-z]{2} \d{1,2}, \d{4}$/u);
});
