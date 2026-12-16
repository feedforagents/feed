import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer with no email does not read as email verified", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", emailVerifiedAt: 123 });
  expect(data?.emailVerifiedAt).toBeNull();
});
