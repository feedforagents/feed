import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer bio as the bio it names", () => {
  const viewer = decodeViewer({ accountId: "u1", handle: "ada", bio: " viewer " });
  expect(viewer?.bio).toBe("viewer");
});
