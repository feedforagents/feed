import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer play mode sent as play_mode", () => {
  const data = decodeViewer({ accountId: "a1", handle: "h", play_mode: "social" });
  expect(data?.uiMode).toBe("social");
});
