import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer UI mode as the mode it names", () => {
  expect(decodeViewer({ accountId: "a1", handle: "alice", uiMode: " social " })?.uiMode).toBe("social");
  expect(decodeViewer({ accountId: "a1", handle: "alice", uiMode: "game" })?.uiMode).toBe("game");
});
