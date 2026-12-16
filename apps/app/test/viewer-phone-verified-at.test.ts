import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a phone-verified time", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", phoneVerifiedAt: 123 });
  expect(data?.phoneVerifiedAt).toBeNull();
});
