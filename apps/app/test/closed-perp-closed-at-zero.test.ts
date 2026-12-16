import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed perp position with a closed-at of zero does not read as closed", () => {
  const data = decodeClosedPositions({ perpPositions: [{ id: "p1", ticker: "ABC", closedAt: 0 }] });
  expect(data).toHaveLength(0);
});
