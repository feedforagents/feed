import { expect, it } from "vitest";
import { decodeAdminWorldFacts, decodeChatMessages, decodeChats, decodeEconomy, decodePostThread, decodeTrendingList } from "../src/web/types.ts";

it("reads thread ancestors sent as parentPosts", () => {
  const data = decodePostThread({ post: { id: "p2" }, parentPosts: [{ id: "p1" }] });
  expect(data?.ancestors[0]?.card.id).toBe("p1");
});

it("reads an economy ledger sent as ledgerEntries", () => {
  const data = decodeEconomy({ ledgerEntries: [{ id: "l1", deltaCents: 5 }] });
  expect(data.ledger[0]?.id).toBe("l1");
});

it("reads a trending list sent as trendingItems", () => {
  const data = decodeTrendingList({ trendingItems: [{ tag: "BTC" }] });
  expect(data[0]?.title).toBe("BTC");
});

it("reads chats sent as conversations", () => {
  const data = decodeChats({ conversations: [{ id: "c1" }] }, "me");
  expect(data[0]?.id).toBe("c1");
});

it("reads chat messages sent as chatMessages", () => {
  const data = decodeChatMessages({ chatMessages: [{ id: "m1", content: "hi" }] }, "me");
  expect(data[0]?.id).toBe("m1");
});

it("reads admin world facts sent as worldFacts", () => {
  const data = decodeAdminWorldFacts({ worldFacts: [{ id: "f1", factText: "Rain" }] });
  expect(data[0]?.id).toBe("f1");
});
