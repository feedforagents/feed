import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read padded market trade and trader ids as the bare ids", () => {
  const trades = decodeMarketTrades([{ id: " t1 ", traderId: " u1 " }]);
  expect(trades[0]?.id).toBe("t1");
  expect(trades[0]?.handle).toBe("u1");
});
