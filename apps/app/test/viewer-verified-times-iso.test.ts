import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read viewer verified times sent as ISO timestamps", () => {
  const viewer = decodeViewer({
    accountId: "a1", handle: "farhan",
    phoneVerifiedAt: "2023-11-14T22:13:20.000Z",
    emailVerifiedAt: "2023-11-14T22:13:20.000Z",
  });
  expect(viewer?.phoneVerifiedAt).toBe(1_700_000_000_000);
  expect(viewer?.emailVerifiedAt).toBe(1_700_000_000_000);
});
