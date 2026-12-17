import { expect, it } from "vitest";
import { decodeChatMessages, decodeExplore, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a post author avatar sent as avatar", () => {
  const data = decodePost({ id: "p1", avatar: "https://example.com/a.png" });
  expect(data?.card.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a quoted post author avatar sent as avatar", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", avatar: "https://example.com/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a market trade trader avatar sent as avatar", () => {
  const data = decodeMarketTrades([{ id: "t1", avatar: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore organization avatar sent as avatar", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", avatar: "https://example.com/a.png" }] } });
  expect(data.organizations[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a chat message sender avatar sent as avatar", () => {
  const data = decodeChatMessages([{ id: "m1", avatar: "https://example.com/a.png" }], "viewer");
  expect(data[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a notification actor avatar sent as avatar", () => {
  const data = decodeNotifications([{ id: "n1", avatar: "https://example.com/a.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBe("https://example.com/a.png");
});
