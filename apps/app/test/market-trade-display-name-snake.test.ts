import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader name sent as display_name", () => {
  const data = decodeMarketTrades([{ display_name: "Ada" }]);
  expect(data[0]?.displayName).toBe("Ada");
});
