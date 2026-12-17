import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeArticles, decodeNotifications, decodePnlHistory, decodePosts, decodeSkillHosts } from "../src/web/types.ts";

it("reads posts sent as postItems", () => {
  const data = decodePosts({ postItems: [{ id: "p1" }] });
  expect(data[0]?.card.id).toBe("p1");
});

it("reads articles sent as articleItems", () => {
  const data = decodeArticles({ articleItems: [{ id: "a1" }] });
  expect(data[0]?.id).toBe("a1");
});

it("reads alpha invites sent as alphaInvites", () => {
  const data = decodeAlphaInvites({ alphaInvites: [{ id: "i1" }] });
  expect(data[0]?.id).toBe("i1");
});

it("reads notifications sent as notificationItems", () => {
  const data = decodeNotifications({ notificationItems: [{ id: "n1" }] });
  expect(data.items[0]?.item.id).toBe("n1");
});

it("reads skill hosts sent as hostOptions", () => {
  const data = decodeSkillHosts({ hostOptions: [{ id: "claude", label: "Claude Custom" }] });
  expect(data.hosts).toHaveLength(1);
  expect(data.hosts[0]?.launcher.label).toBe("Claude Custom");
});

it("reads pnl history sent as historyPoints", () => {
  const data = decodePnlHistory({ historyPoints: [{ timestamp: 1000, value: 2 }] });
  expect(data[0]?.value).toBe(2);
});
