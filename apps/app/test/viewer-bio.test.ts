import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a bio", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", bio: "Secret" });
  expect(data?.bio).toBe(""));
});
