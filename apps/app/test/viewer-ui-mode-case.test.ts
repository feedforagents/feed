import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a viewer UI mode case-insensitively", () => {
  expect(decodeViewer({ accountId: "u1", handle: "ada", uiMode: "Social" })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "u1", handle: "ada", uiMode: " social_mode " })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "u1", handle: "ada", uiMode: "Game" })?.uiMode).toBe("game");
});
