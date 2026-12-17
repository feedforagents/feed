import { expect, it } from "vitest";
import { decodeChats, decodeExplore, decodeFollowList, decodeModerationList, decodeProfileBundle, decodeViewer } from "../src/web/types.ts";

it("reads a viewer avatar sent as profileImageUrl", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", profileImageUrl: "https://example.com/a.png" });
  expect(data?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore account avatar sent as profileImageUrl", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "ada", profileImageUrl: "https://example.com/a.png" }] } });
  expect(data.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a chat member avatar sent as profileImageUrl", () => {
  const data = decodeChats([{ id: "c1", members: [{ memberId: "u2", handle: "ada", profileImageUrl: "https://example.com/a.png" }] }], "u1");
  expect(data[0]?.peerAvatarUrl).toBe("https://example.com/a.png");
});

it("reads a profile avatar sent as profileImageUrl", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", profileImageUrl: "https://example.com/a.png" } }, null);
  expect(data?.summary.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a follow list avatar sent as profileImageUrl", () => {
  const data = decodeFollowList([{ handle: "ada", profileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a moderation avatar sent as profileImageUrl", () => {
  const data = decodeModerationList([{ handle: "ada", profileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});
