// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { formatChange24hPct } from "../src/web/types.ts";

it("a 24h change too small to show at one decimal reads as +0.0%, not a red -0.0%", () => {
  expect(formatChange24hPct(-0.04)).toEqual({ label: "+0.0%", positive: true });
  expect(formatChange24hPct(-0.01)).toEqual({ label: "+0.0%", positive: true });
  expect(formatChange24hPct(0)).toEqual({ label: "+0.0%", positive: true });
});

it("a 24h change that shows at one decimal keeps its sign and tone", () => {
  expect(formatChange24hPct(-0.05)).toEqual({ label: "-0.1%", positive: false });
  expect(formatChange24hPct(-1.25)).toEqual({ label: "-1.3%", positive: false });
  expect(formatChange24hPct(1.25)).toEqual({ label: "+1.3%", positive: true });
});
