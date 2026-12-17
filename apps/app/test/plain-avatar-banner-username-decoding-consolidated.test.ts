import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeArticle, decodeProfileBundle, decodeViewer } from "../src/web/types.ts";

it("reads an alpha invite actor avatar sent as avatar", () => {
  const data = decodeAlphaInvites([{ id: "i1", avatar: "https://example.com/a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
});

it("reads an article org avatar sent as orgAvatar", () => {
  const data = decodeArticle({ id: "a1", orgAvatar: "https://example.com/o.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/o.png");
});

it("reads an article org avatar sent as avatar", () => {
  const data = decodeArticle({ id: "a1", avatar: "https://example.com/o.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/o.png");
});

it("reads a viewer banner sent as banner", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", banner: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as banner", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", banner: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a viewer handle sent as username", () => {
  const data = decodeViewer({ accountId: "u1", username: "ada" });
  expect(data?.handle).toBe("ada");
});

it("reads a profile handle sent as username", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", username: "ada" } }, null);
  expect(data?.summary.handle).toBe("ada");
});
