import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("read a closed perp closed-at in seconds as milliseconds", () => {
  const closed = decodeClosedPositions({
    perpPositions: [{ id: "p1", ticker: "ABC", side: "long", closedAt: 1_700_000_000 }],
  });
  expect(closed[0]?.closedAtLabel).toMatch(/^2023-11-1[45]$/u);
});
