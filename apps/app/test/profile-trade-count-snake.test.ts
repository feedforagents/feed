import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile trade count sent as trade_count", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", trade_count: 9 } }, null);
  expect(data?.tradeCount).toBe(9));
});
