import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeArticle, decodeChats, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a post author display name sent as authorName", () => {
  const data = decodePost({ id: "p1", authorName: "Ada Lovelace" });
  expect(data?.card.authorDisplayName).toBe("Ada Lovelace");
});

it("reads a quoted post author display name sent as author_name", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", author_name: "Ada Lovelace" } });
  expect(data?.card.quotePost?.authorDisplayName).toBe("Ada Lovelace");
});

it("reads a via-client name sent as clientName", () => {
  const data = decodePost({ id: "p1", clientName: "Ada Client" });
  expect(data?.card.viaClientName).toBe("Ada Client");
});

it("reads a reposted-by name sent as reposter_name", () => {
  const data = decodePost({ id: "p1", repostedByHandle: "ada", reposter_name: "Ada Lovelace" });
  expect(data?.card.repostedBy?.name).toBe("Ada Lovelace");
});

it("reads a market trade trader display name sent as traderName", () => {
  const data = decodeMarketTrades([{ id: "t1", traderName: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});

it("reads an alpha invite actor display name sent as inviterName", () => {
  const data = decodeAlphaInvites([{ id: "i1", inviterName: "Ada Lovelace" }]);
  expect(data[0]?.actorDisplayName).toBe("Ada Lovelace");
});

it("reads a notification actor name sent as actor_display_name", () => {
  const data = decodeNotifications([{ id: "n1", actor_display_name: "Ada Lovelace" }]);
  expect(data.items[0]?.item.actorName).toBe("Ada Lovelace");
});

it("reads an article source org name sent as orgName", () => {
  const data = decodeArticle({ id: "a1", orgName: "Ada Org" });
  expect(data?.source).toBe("Ada Org");
});

it("reads a chat title sent as chat_title", () => {
  const data = decodeChats([{ id: "c1", chat_title: "Ada Room" }], "viewer");
  expect(data[0]?.title).toBe("Ada Room");
});
