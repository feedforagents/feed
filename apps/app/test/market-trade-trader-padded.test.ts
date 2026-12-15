import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a padded market trade trader name, handle and avatar as the values they name", () => {
  const trades = decodeMarketTrades([{ id: "t1", traderHandle: " ada ", traderDisplayName: " Ada ", traderAvatarUrl: " https://example.com/a.png " }]);
  expect(trades[0]?.displayName).toBe("Ada");
  expect(trades[0]?.handle).toBe("ada");
  expect(trades[0]?.avatarUrl).toBe("https://example.com/a.png");
});
