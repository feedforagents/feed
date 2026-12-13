// spec/markets/spotPerp.md, "Story: NPC spot trades drive the index price"
import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads market-trades trader and market kind with trailing punctuation as the bare values", () => {
  const trades = decodeMarketTrades([{ traderKind: "npc!", marketKind: "prediction!", side: "buy_yes", priceCents: 42, sharesOrSize: 300 }]);
  expect(trades[0]?.isNpc).toBe(true);
  expect(trades[0]?.priceLabel).toBe("42%");
  expect(trades[0]?.shares).toBe(3);
  const cased = decodeMarketTrades([{ traderKind: "NPC", marketKind: "Prediction", side: "buy_yes", priceCents: 42, sharesOrSize: 300 }]);
  expect(cased[0]?.isNpc).toBe(true);
  expect(cased[0]?.priceLabel).toBe("42%");
  expect(cased[0]?.shares).toBe(3);
  const spaced = decodeMarketTrades([{ traderKind: " npc", marketKind: " prediction", side: "buy_yes", priceCents: 42, sharesOrSize: 300 }]);
  expect(spaced[0]?.isNpc).toBe(true);
  expect(spaced[0]?.shares).toBe(3);
  const fallback = decodeMarketTrades([{ traderKind: "npc2", marketKind: "prediction2", side: "buy_yes", priceCents: 42, sharesOrSize: 300 }]);
  expect(fallback[0]?.isNpc).toBe(false);
  expect(fallback[0]?.shares).toBeUndefined();
});
