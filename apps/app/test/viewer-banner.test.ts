import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a banner", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", bannerUrl: "https://x/b.png" });
  expect(data?.bannerUrl).toBeNull());
});
