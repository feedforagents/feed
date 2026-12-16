import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a masked email", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", emailMasked: "a***@x" });
  expect(data?.emailMasked).toBeNull();
});
