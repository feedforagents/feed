import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not read in social mode", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", uiMode: "social" });
  expect(data?.uiMode).toBe("game"));
});
