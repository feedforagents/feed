import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry an email-verified time", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", emailVerifiedAt: 456 });
  expect(data?.emailVerifiedAt).toBeNull();
});
