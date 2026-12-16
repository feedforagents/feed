import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a reviewer mark", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", isReviewer: true });
  expect(data?.isReviewer).toBe(false);
});
