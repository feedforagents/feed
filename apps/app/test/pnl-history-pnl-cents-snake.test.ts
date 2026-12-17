import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("reads a pnl history pnl sent as pnl_cents", () => {
  const data = decodePnlHistory([{ timestamp: 1700000000, pnl_cents: 6789 }]);
  expect(data[0]?.value).toBe(67.89);
});
