import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer display name, masked email and phone tail as the values they name", () => {
  const viewer = decodeViewer({ accountId: "u1", handle: "ada", displayName: " Ada ", emailMasked: " a***@example.com ", phoneLast2: " 42 " });
  expect(viewer?.displayName).toBe("Ada");
  expect(viewer?.emailMasked).toBe("a***@example.com");
  expect(viewer?.phoneLast2).toBe("42");
});
