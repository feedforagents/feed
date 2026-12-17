import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeChatMessages, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a quoted post author avatar sent as authorProfileImageUrl", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", authorProfileImageUrl: "https://example.com/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a post author avatar sent as authorProfileImageUrl", () => {
  const data = decodePost({ id: "p1", authorProfileImageUrl: "https://example.com/a.png" });
  expect(data?.card.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a market trade trader avatar sent as traderProfileImageUrl", () => {
  const data = decodeMarketTrades([{ id: "t1", traderProfileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a chat message sender avatar sent as senderProfileImageUrl", () => {
  const data = decodeChatMessages([{ id: "m1", senderProfileImageUrl: "https://example.com/a.png" }], "viewer");
  expect(data[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an alpha invite actor avatar sent as actorProfileImageUrl", () => {
  const data = decodeAlphaInvites([{ id: "i1", actorProfileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a notification actor avatar sent as actorProfileImageUrl", () => {
  const data = decodeNotifications([{ id: "n1", actorProfileImageUrl: "https://example.com/a.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBe("https://example.com/a.png");
});
