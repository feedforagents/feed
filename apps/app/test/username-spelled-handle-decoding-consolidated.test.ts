import { expect, it } from "vitest";
import { decodeAdminReports, decodeAlphaInvites, decodeChatMessages, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a post author handle sent as authorUsername", () => {
  const data = decodePost({ id: "p1", authorUsername: "ada" });
  expect(data?.card.authorHandle).toBe("ada");
});

it("reads a quoted post author handle sent as author_username", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", author_username: "ada" } });
  expect(data?.card.quotePost?.authorHandle).toBe("ada");
});

it("reads a reply-to handle sent as replyToUsername", () => {
  const data = decodePost({ id: "p1", replyToUsername: "ada" });
  expect(data?.card.replyToHandle).toBe("ada");
});

it("reads a reposted-by handle sent as reposted_by_username", () => {
  const data = decodePost({ id: "p1", reposted_by_username: "ada" });
  expect(data?.card.repostedByHandle).toBe("ada");
});

it("reads a market trade trader handle sent as traderUsername", () => {
  const data = decodeMarketTrades([{ id: "t1", traderUsername: "ada" }]);
  expect(data[0]?.handle).toBe("ada");
});

it("reads a chat message sender handle sent as sender_username", () => {
  const data = decodeChatMessages([{ id: "m1", sender_username: "ada" }], "viewer");
  expect(data[0]?.senderHandle).toBe("ada");
});

it("reads an alpha invite actor handle sent as inviterUsername", () => {
  const data = decodeAlphaInvites([{ id: "i1", inviterUsername: "ada" }]);
  expect(data[0]?.actorHandle).toBe("ada");
});

it("reads a notification actor handle sent as actor_username", () => {
  const data = decodeNotifications([{ id: "n1", actor_username: "ada" }]);
  expect(data.items[0]?.item.actorHandle).toBe("ada");
});

it("reads an admin report reporter handle sent as reporterUsername", () => {
  const data = decodeAdminReports([{ id: "r1", reporterUsername: "ada" }]);
  expect(data[0]?.reporterHandle).toBe("ada");
});
