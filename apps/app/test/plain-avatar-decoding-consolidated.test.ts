import { expect, it } from "vitest";
import { decodeAdminUsers, decodeFollowList, decodeModerationList, decodeProfileBundle, decodeViewer } from "../src/web/types.ts";

it("reads a viewer avatar sent as avatar", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", avatar: "https://example.com/a.png" });
  expect(data?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a profile avatar sent as avatar", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", avatar: "https://example.com/a.png" } }, null);
  expect(data?.summary.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a follow list avatar sent as avatar", () => {
  const data = decodeFollowList([{ handle: "ada", avatar: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a moderation avatar sent as avatar", () => {
  const data = decodeModerationList([{ handle: "ada", avatar: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an admin user avatar sent as avatar", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "ada", avatar: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});
