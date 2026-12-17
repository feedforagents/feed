import { expect, it } from "vitest";
import { decodePnlHistory } from "../src/web/types.ts";

it("reads a pnl history cumulative pnl sent as cumulative_pnl_cents", () => {
  const data = decodePnlHistory([{ timestamp: 1700000000, cumulative_pnl_cents: 12345 }]);
  expect(data[0]?.value).toBe(123.45);
});
