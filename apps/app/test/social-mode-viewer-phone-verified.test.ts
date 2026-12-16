import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a phone-verified time", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", phoneVerifiedAt: 123 });
  expect(data?.phoneVerifiedAt).toBeNull();
});
