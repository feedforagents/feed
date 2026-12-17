import { expect, it } from "vitest";
import { decodeExplore, decodeFollowList, decodeModerationList, decodeProfileBundle, decodeUsersSearch, decodeViewer } from "../src/web/types.ts";

it("reads a viewer bio sent as biography", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", biography: "Ada bio" });
  expect(data?.bio).toBe("Ada bio");
});

it("reads an Explore account bio sent as summary", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "ada", summary: "Ada bio" }] } });
  expect(data.accounts[0]?.bio).toBe("Ada bio");
});

it("reads a profile bio sent as biography", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", biography: "Ada bio" } }, null);
  expect(data?.summary.bio).toBe("Ada bio");
});

it("reads a follow-list bio sent as summary", () => {
  const data = decodeFollowList([{ handle: "ada", summary: "Ada bio" }]);
  expect(data[0]?.bio).toBe("Ada bio");
});

it("reads a moderation bio sent as biography", () => {
  const data = decodeModerationList([{ handle: "ada", biography: "Ada bio" }]);
  expect(data[0]?.bio).toBe("Ada bio");
});

it("reads a users-search account bio sent as summary", () => {
  const data = decodeUsersSearch([{ id: "u1", handle: "ada", summary: "Ada bio" }]);
  expect(data.accounts[0]?.bio).toBe("Ada bio");
});
