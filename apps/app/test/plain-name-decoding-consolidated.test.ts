import { expect, it } from "vitest";
import { decodeAdminUsers, decodeFollowList, decodeModerationList, decodePost, decodeProfileBundle } from "../src/web/types.ts";

it("reads a quoted post author name sent as name", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", authorHandle: "ada", name: "Ada Lovelace" } });
  expect(data?.card.quotePost?.authorDisplayName).toBe("Ada Lovelace");
});

it("reads a profile name sent as name", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", name: "Ada Lovelace" } }, null);
  expect(data?.summary.displayName).toBe("Ada Lovelace");
});

it("reads a follow list name sent as name", () => {
  const data = decodeFollowList([{ handle: "ada", name: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});

it("reads a moderation name sent as name", () => {
  const data = decodeModerationList([{ handle: "ada", name: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});

it("reads an admin user name sent as name", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "ada", name: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});
