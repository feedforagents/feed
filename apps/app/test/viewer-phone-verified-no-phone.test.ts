import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer with no phone does not read as phone verified", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", phoneVerifiedAt: 123 });
  expect(data?.phoneVerifiedAt).toBeNull();
});
