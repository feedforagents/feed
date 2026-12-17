import { expect, it } from "vitest";
import { decodeAdminReports, decodeAdminWorldFacts, decodeChatMessages, decodeEconomy, decodeNotifications, decodePost } from "../src/web/types.ts";

const postedAt = Date.now() - 48 * 60 * 60 * 1000;

it("reads a post creation time sent as postedAt", () => {
  const data = decodePost({ id: "p1", postedAt });
  expect(data?.createdAtMs).toBe(postedAt);
});

it("reads a ledger entry creation time sent as postedAt", () => {
  const data = decodeEconomy({ ledger: [{ id: "l1", postedAt }] });
  expect(data.ledger[0]?.createdAtMs).toBe(postedAt);
});

it("reads a chat message creation time sent as postedAt", () => {
  const data = decodeChatMessages([{ id: "m1", postedAt }], "viewer-1");
  expect(data[0]?.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a notification creation time sent as postedAt", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", postedAt }] });
  expect(data.items[0]?.item.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads an admin report creation time sent as postedAt", () => {
  const data = decodeAdminReports([{ id: "r1", postedAt }]);
  expect(data[0]?.createdAtLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a world fact creation time sent as postedAt", () => {
  const data = decodeAdminWorldFacts([{ id: "f1", postedAt }]);
  expect(data[0]?.createdAtLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});
