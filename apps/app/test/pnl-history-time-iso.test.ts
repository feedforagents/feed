import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("read a pnl history time sent as an ISO timestamp", () => {
  const points = decodePnlHistory([{ timestamp: "2023-11-14T22:13:20.000Z", pnlCents: 150 }]);
  expect(points).toEqual([{ time: 1_700_000_000_000, value: 1.5 }]);
});
