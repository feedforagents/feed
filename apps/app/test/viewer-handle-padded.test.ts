import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer handle as the bare handle", () => {
  const viewer = decodeViewer({ accountId: "acct1", handle: " farhan " });
  expect(viewer?.handle).toBe("farhan");
});
