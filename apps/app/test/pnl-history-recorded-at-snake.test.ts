import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("reads a pnl history time sent as recorded_at", () => {
  const data = decodePnlHistory([{ recorded_at: 1700000000000, value: 1 }]);
  expect(data[0]?.time).toBe(1700000000000);
});
