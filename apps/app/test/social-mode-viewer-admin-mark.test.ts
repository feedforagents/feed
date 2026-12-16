import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry an admin mark", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", isAdmin: true });
  expect(data?.isAdmin).toBe(false);
});
