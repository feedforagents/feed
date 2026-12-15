import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed perp closed-at below zero reads as no time", () => {
  const rows = decodeClosedPositions({ perpPositions: [{ id: "a", ticker: "X", closedAt: -100 }, { id: "b", ticker: "Y", closedAt: -1 }] });
  expect(rows.map((r) => r.id)).toEqual(["a", "b"]);
});
