import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer avatar and banner URL as the bare URLs", () => {
  const viewer = decodeViewer({
    accountId: "acct1",
    handle: "farhan",
    avatarUrl: " https://example.com/a.jpg ",
    bannerUrl: " https://example.com/b.jpg ",
  });
  expect(viewer?.avatarUrl).toBe("https://example.com/a.jpg");
  expect(viewer?.bannerUrl).toBe("https://example.com/b.jpg");
});
