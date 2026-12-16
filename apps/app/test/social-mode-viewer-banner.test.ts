import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a banner", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", bannerUrl: "b.png" });
  expect(data?.bannerUrl).toBeNull();
});
