import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry a tier", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", tier: "S" }]);
  expect(data[0]?.tier).toBeNull();
});
