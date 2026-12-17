import { expect, it } from "vitest";
import { decodeProfileBundle, decodeViewer } from "../src/web/types.ts";

it("reads a viewer banner sent as bannerImageUrl", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", bannerImageUrl: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a viewer banner sent as coverUrl", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", coverUrl: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a viewer banner sent as cover_image_url", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", cover_image_url: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as bannerImageUrl", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", bannerImageUrl: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as banner_image_url", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", banner_image_url: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as coverImageUrl", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", coverImageUrl: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});
