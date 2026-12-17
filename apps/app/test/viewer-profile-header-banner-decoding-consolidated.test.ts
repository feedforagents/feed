import { expect, it } from "vitest";
import { decodeProfileBundle, decodeViewer } from "../src/web/types.ts";

it("reads a viewer banner sent as headerUrl", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", headerUrl: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a viewer banner sent as headerImageUrl", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", headerImageUrl: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a viewer banner sent as header_image_url", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", header_image_url: "https://example.com/b.png" });
  expect(data?.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as headerUrl", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", headerUrl: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as header_url", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", header_url: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});

it("reads a profile banner sent as headerImage", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "ada", headerImage: "https://example.com/b.png" } }, null);
  expect(data?.summary.bannerUrl).toBe("https://example.com/b.png");
});
