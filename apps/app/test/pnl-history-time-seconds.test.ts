import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("read a pnl history time in seconds as milliseconds", () => {
  expect(decodePnlHistory([{ timestamp: 1_700_000_000, pnlCents: 150 }])).toEqual([{ time: 1_700_000_000_000, value: 1.5 }]);
});
