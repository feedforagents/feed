import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a display name", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", displayName: "Alice" });
  expect(data?.displayName).toBe("a");
});
