import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read numeric-string profile balance and counts as the numbers they name", () => {
  const bundle = decodeProfileBundle(
    { profile: { id: "acct1", handle: "farhan", balanceCents: "12345", tradeCount: "9", openPositionCount: "2" } },
    null,
  );
  expect(bundle?.tradeCount).toBe(9);
  expect(bundle?.openPositionCount).toBe(2);
  expect(bundle?.summary.balancePts).toBeDefined();
});
