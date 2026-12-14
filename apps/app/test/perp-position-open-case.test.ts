import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a perp position whose status is spelled Open is not closed", () => {
  const position = (id: string, status: string) => ({ id, ticker: "FEED", side: "long", status });
  const positions = decodePositions({
    perpPositions: [position("p-open", "Open"), position("p-lower", "open"), position("p-closed", "Closed")],
  });
  expect(positions.map((p) => [p.row.id, p.isClosed])).toEqual([
    ["p-open", false],
    ["p-lower", false],
    ["p-closed", true],
  ]);
});
