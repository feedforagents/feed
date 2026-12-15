import { expect, it } from "vitest";
import { formatCountdown } from "../src/web/types.ts";

it("a countdown does not read a minute or hour short", () => {
  expect(formatCountdown(Date.now() + 61_000)).toBe("2m");
  expect(formatCountdown(Date.now() + 90 * 60_000 + 5_000)).toBe("2h");
});
