import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile trade count below its open positions reads at the open count", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "a", tradeCount: 1, openPositionCount: 3 } }, null);
  expect(bundle?.tradeCount).toBe(3);
});
