import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry an admin mark", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", isAdmin: true });
  expect(data?.isAdmin).toBe(false));
});
