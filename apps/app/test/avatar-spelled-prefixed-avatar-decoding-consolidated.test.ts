import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeChatMessages, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a quoted post author avatar sent as authorAvatar", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", authorAvatar: "https://example.com/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a post author avatar sent as author_avatar", () => {
  const data = decodePost({ id: "p1", author_avatar: "https://example.com/a.png" });
  expect(data?.card.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a market trade trader avatar sent as traderAvatar", () => {
  const data = decodeMarketTrades([{ id: "t1", traderAvatar: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a chat message sender avatar sent as sender_avatar", () => {
  const data = decodeChatMessages([{ id: "m1", sender_avatar: "https://example.com/a.png" }], "viewer");
  expect(data[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an alpha invite actor avatar sent as actorAvatar", () => {
  const data = decodeAlphaInvites([{ id: "i1", actorAvatar: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a notification actor avatar sent as actor_avatar", () => {
  const data = decodeNotifications([{ id: "n1", actor_avatar: "https://example.com/a.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBe("https://example.com/a.png");
});
