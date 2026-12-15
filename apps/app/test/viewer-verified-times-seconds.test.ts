import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read viewer verified times in seconds as milliseconds", () => {
  const viewer = decodeViewer({ accountId: "a1", handle: "farhan", phoneVerifiedAt: 1_700_000_000, emailVerifiedAt: 1_700_000_000 });
  expect(viewer?.phoneVerifiedAt).toBe(1_700_000_000_000);
  expect(viewer?.emailVerifiedAt).toBe(1_700_000_000_000);
});
