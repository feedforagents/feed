import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a reviewer mark", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", isReviewer: true });
  expect(data?.isReviewer).toBe(false));
});
