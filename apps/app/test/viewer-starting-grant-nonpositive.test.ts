import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer starting grant that is not positive reads as the default grant", () => {
  expect(decodeViewer({ accountId: "a1", handle: "a", startingGrantCents: -100 })?.startingGrantCents).toBe(10000);
});
