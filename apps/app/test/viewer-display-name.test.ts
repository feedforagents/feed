import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer reads by handle, not by a display name", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", displayName: "Secret" });
  expect(data?.displayName).toBe("alpha");
});
