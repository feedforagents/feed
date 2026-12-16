import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post trade embed flag sent as show_trade_embed", () => {
  const data = decodePost({ id: "p-1", ticker: "BTC", show_trade_embed: false });
  expect(data?.card.marketBadge).toBeUndefined();
});
