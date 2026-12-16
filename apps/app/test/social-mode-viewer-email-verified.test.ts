import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry an email-verified time", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", emailVerifiedAt: 456 });
  expect(data?.emailVerifiedAt).toBeNull();
});
