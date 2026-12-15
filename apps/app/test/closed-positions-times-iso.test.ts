import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("read closed position settled and closed times sent as ISO timestamps", () => {
  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: "m1", side: "yes", settledAt: "2023-11-14T22:13:20.000Z" }],
    perpPositions: [{ id: "p1", ticker: "ABC", side: "long", closedAt: "2023-11-14T22:13:20.000Z" }],
  });
  expect(closed).toHaveLength(2);
  for (const item of closed) expect(item.closedAtLabel).toMatch(/^2023-11-1[45]$/u);
});
