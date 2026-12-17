import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeChatMessages, decodeMarketTrades, decodeNotifications, decodePost } from "../src/web/types.ts";

it("reads a post author handle sent as username", () => {
  const data = decodePost({ id: "p1", username: "ada" });
  expect(data?.card.authorHandle).toBe("ada");
});

it("reads a quoted post author handle sent as username", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", username: "ada" } });
  expect(data?.card.quotePost?.authorHandle).toBe("ada");
});

it("reads a market trade trader handle sent as username", () => {
  const data = decodeMarketTrades([{ id: "t1", username: "ada" }]);
  expect(data[0]?.handle).toBe("ada");
});

it("reads a chat message sender handle sent as username", () => {
  const data = decodeChatMessages([{ id: "m1", username: "ada" }], "viewer");
  expect(data[0]?.senderHandle).toBe("ada");
});

it("reads an alpha invite actor handle sent as username", () => {
  const data = decodeAlphaInvites([{ id: "i1", username: "ada" }]);
  expect(data[0]?.actorHandle).toBe("ada");
});

it("reads a notification actor handle sent as username", () => {
  const data = decodeNotifications([{ id: "n1", username: "ada" }]);
  expect(data.items[0]?.item.actorHandle).toBe("ada");
});
