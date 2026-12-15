import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile open-position count below its listed positions reads at the listed count", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "a", openPositionCount: 1 }, positions: { predictionPositions: [{ marketId: "m1", shares: 100 }, { marketId: "m2", shares: 100 }] } }, null);
  expect(bundle?.openPositionCount).toBe(2);
});
