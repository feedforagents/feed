import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("read a padded position market status as the status it names", () => {
  const positions = decodePositions({
    predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, marketStatus: " Open " }],
    perpPositions: [{ id: "p1", ticker: "ABC", side: "long", status: " Open " }],
  });
  expect(positions.map((p) => p.marketStatus)).toEqual(["open", "open"]);
});
