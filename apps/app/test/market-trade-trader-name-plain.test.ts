import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader name sent as name", () => {
  const data = decodeMarketTrades([{ id: "t1", name: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});
