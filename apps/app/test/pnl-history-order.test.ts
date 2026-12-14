import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("returns pnl history points in time order, once each", () => {
  expect(decodePnlHistory([
    { timestamp: 3000, pnlCents: 150 },
    { timestamp: 1000, pnlCents: -50 },
    { timestamp: 3000, pnlCents: 200 },
    { timestamp: 2000, pnlCents: 0 },
  ])).toEqual([
    { time: 1000, value: -0.5 },
    { time: 2000, value: 0 },
    { time: 3000, value: 2 },
  ]);
});
