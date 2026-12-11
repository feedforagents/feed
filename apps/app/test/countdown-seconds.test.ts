// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, expect, it, vi } from "vitest";
import { formatCountdown } from "../src/web/types.ts";

const NOW = 1_700_000_000_000;

afterEach(() => vi.restoreAllMocks());

it("a market closing in under a minute counts down in seconds, not a flat 1m", () => {
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  expect(formatCountdown(NOW + 500)).toBe("1s");
  expect(formatCountdown(NOW + 5_000)).toBe("5s");
  expect(formatCountdown(NOW + 59_000)).toBe("59s");
});

it("minute, hour, day and expired labels are unchanged at and past a minute", () => {
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  expect(formatCountdown(NOW + 59_500)).toBe("1m");
  expect(formatCountdown(NOW + 60_000)).toBe("1m");
  expect(formatCountdown(NOW + 119_000)).toBe("1m");
  expect(formatCountdown(NOW + 59 * 60_000)).toBe("59m");
  expect(formatCountdown(NOW + 60 * 60_000)).toBe("1h");
  expect(formatCountdown(NOW + 23 * 3_600_000)).toBe("23h");
  expect(formatCountdown(NOW + 24 * 3_600_000)).toBe("1d");
  expect(formatCountdown(NOW)).toBe("Expired");
  expect(formatCountdown(NOW - 5_000)).toBe("Expired");
});
