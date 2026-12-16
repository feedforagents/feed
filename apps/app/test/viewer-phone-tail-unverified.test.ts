import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer with no verified phone does not carry a phone tail", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", phoneLast2: "42" });
  expect(data?.phoneLast2).toBeNull();
});
