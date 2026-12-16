import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite alpha flag sent as is_alpha", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "pending", is_alpha: false }]);
  expect(data[0]?.isAlpha).toBe(false));
});
