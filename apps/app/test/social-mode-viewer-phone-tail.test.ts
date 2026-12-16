import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a phone tail", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", phoneLast2: "42" });
  expect(data?.phoneLast2).toBeNull();
});
