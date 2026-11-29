// spec/markets/prediction.md, "Selling shares floors gross proceeds to whole cents before charging the canonical fee"; spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage"
import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

function toneFor(marketKind: string, side: string): string {
  const trades = decodeMarketTrades({
    trades: [
      {
        id: "t1",
        marketKind,
        side,
        traderId: "bob",
        traderHandle: "bob",
        traderDisplayName: "Bob Trader",
        notionalCents: 1000,
        priceCents: 50,
        sharesOrSize: 1000,
        createdAt: Date.now() - 60_000,
      },
    ],
  });
  return trades[0].tone;
}

it("tones prediction tape entries by the direction the trade pushes YES odds (spec/markets/prediction.md, \"Selling shares floors gross proceeds to whole cents before charging the canonical fee\")", () => {
  expect(toneFor("prediction", "buy_yes")).toBe("ok");
  expect(toneFor("prediction", "sell_no")).toBe("ok");
  expect(toneFor("prediction", "sell_yes")).toBe("destructive");
  expect(toneFor("prediction", "buy_no")).toBe("destructive");
});

it("tones perp tape entries by the direction the trade pushes the mark (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  expect(toneFor("perp", "open_long")).toBe("ok");
  expect(toneFor("perp", "add_long")).toBe("ok");
  expect(toneFor("perp", "close_short")).toBe("ok");
  expect(toneFor("perp", "reduce_short")).toBe("ok");
  expect(toneFor("perp", "liquidate_short")).toBe("ok");
  expect(toneFor("perp", "open_short")).toBe("destructive");
  expect(toneFor("perp", "add_short")).toBe("destructive");
  expect(toneFor("perp", "close_long")).toBe("destructive");
  expect(toneFor("perp", "reduce_long")).toBe("destructive");
  expect(toneFor("perp", "liquidate_long")).toBe("destructive");
});

it("tones spot tape entries by trade direction (spec/markets/spotPerp.md, \"Story: NPC spot trades drive the index price\")", () => {
  expect(toneFor("spot", "buy")).toBe("ok");
  expect(toneFor("spot", "sell")).toBe("destructive");
});
