import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a masked email", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", emailMasked: "a***@x.com" });
  expect(data?.emailMasked).toBeNull();
});
