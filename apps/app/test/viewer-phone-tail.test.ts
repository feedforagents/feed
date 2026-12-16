import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a phone tail", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", phoneLast2: "42" });
  expect(data?.phoneLast2).toBeNull();
});
