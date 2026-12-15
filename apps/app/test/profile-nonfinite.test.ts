import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a non-finite profile balance or count is not read as a number", () => {
  const bundle = decodeProfileBundle({
    profile: {
      id: "a1",
      handle: "ada",
      balanceCents: Number.NaN,
      tradeCount: Number.POSITIVE_INFINITY,
      openPositionCount: Number.NaN,
    },
  }, null);
  expect(bundle?.tradeCount).toBeNull();
  expect(bundle?.openPositionCount).toBeNull();
  expect(bundle?.summary.balancePts).toBeUndefined();
});
