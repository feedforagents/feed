import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeArticle } from "../src/web/types.ts";

it("reads an article org avatar sent as authorOrgProfileImageUrl", () => {
  const data = decodeArticle({ id: "a1", authorOrgProfileImageUrl: "https://example.com/a.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an article org avatar sent as orgProfileImageUrl", () => {
  const data = decodeArticle({ id: "a1", orgProfileImageUrl: "https://example.com/a.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an article org avatar sent as org_profile_image_url", () => {
  const data = decodeArticle({ id: "a1", org_profile_image_url: "https://example.com/a.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an alpha invite inviter avatar sent as inviterAvatarUrl", () => {
  const data = decodeAlphaInvites([{ id: "i1", inviterAvatarUrl: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an alpha invite inviter avatar sent as inviterProfileImageUrl", () => {
  const data = decodeAlphaInvites([{ id: "i1", inviterProfileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an alpha invite inviter avatar sent as inviter_profile_image_url", () => {
  const data = decodeAlphaInvites([{ id: "i1", inviter_profile_image_url: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});
