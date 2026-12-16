import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer with no verified email does not carry a masked email", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", emailMasked: "a***@example.com" });
  expect(data?.emailMasked).toBeNull();
});
