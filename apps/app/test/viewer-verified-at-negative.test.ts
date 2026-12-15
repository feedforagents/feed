import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer verification time below zero reads as not verified", () => {
  const viewer = decodeViewer({ accountId: "a1", handle: "a", phoneVerifiedAt: -1, emailVerifiedAt: -2 });
  expect(viewer?.phoneVerifiedAt).toBeNull();
  expect(viewer?.emailVerifiedAt).toBeNull();
});
