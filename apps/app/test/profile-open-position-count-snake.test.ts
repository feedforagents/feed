import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile open position count sent as open_position_count", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", open_position_count: 2 } }, null);
  expect(data?.openPositionCount).toBe(2));
});
