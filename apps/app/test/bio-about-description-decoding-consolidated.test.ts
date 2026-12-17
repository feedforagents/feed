import { expect, it } from "vitest";
import { decodeExplore, decodeFollowList, decodeModerationList, decodeProfileBundle, decodeUsersSearch, decodeViewer } from "../src/web/types.ts";

it("reads a viewer bio sent as about", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", about: "Ada bio" });
  expect(data?.bio).toBe("Ada bio");
});

it("reads an Explore account bio sent as description", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "ada", description: "Ada bio" }] } });
  expect(data.accounts[0]?.bio).toBe("Ada bio");
});

it("reads a profile bio sent as about", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", about: "Ada bio" } }, null);
  expect(data?.summary.bio).toBe("Ada bio");
});

it("reads a follow-list bio sent as description", () => {
  const data = decodeFollowList([{ handle: "ada", description: "Ada bio" }]);
  expect(data[0]?.bio).toBe("Ada bio");
});

it("reads a moderation bio sent as about", () => {
  const data = decodeModerationList([{ handle: "ada", about: "Ada bio" }]);
  expect(data[0]?.bio).toBe("Ada bio");
});

it("reads a users-search account bio sent as description", () => {
  const data = decodeUsersSearch([{ id: "u1", handle: "ada", description: "Ada bio" }]);
  expect(data.accounts[0]?.bio).toBe("Ada bio");
});
