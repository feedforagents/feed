import { expect, it } from "vitest";
import { decodeAdminStatus, decodeExplore, decodeMarketPriceHistory, decodeMarketTrades, decodePostThread } from "../src/web/types.ts";

it("reads market trades sent as tradeEntries", () => {
  const data = decodeMarketTrades({ tradeEntries: [{ id: "t1" }] });
  expect(data[0]?.id).toBe("t1");
});

it("reads market price history sent as pricePoints", () => {
  const data = decodeMarketPriceHistory({ pricePoints: [{ recordedAt: 1000, priceCents: 55 }] });
  expect(data[0]?.priceCents).toBe(55);
});

it("reads admin ticks sent as tickRows", () => {
  const data = decodeAdminStatus({ tickRows: [{ jobName: "j" }] });
  expect(data.ticks[0]?.jobName).toBe("j");
});

it("reads post thread replies sent as replyItems", () => {
  const data = decodePostThread({ post: { id: "p1" }, replyItems: [{ id: "r1" }] });
  expect(data?.replies[0]?.card.id).toBe("r1");
});

it("reads explore accounts sent as accountItems", () => {
  const data = decodeExplore({ search: { accountItems: [{ handle: "a" }] } });
  expect(data.accounts[0]?.handle).toBe("a");
});

it("reads explore actors sent as actorItems", () => {
  const data = decodeExplore({ search: { actorItems: [{ username: "x" }] } });
  expect(data.actors[0]?.username).toBe("x");
});
