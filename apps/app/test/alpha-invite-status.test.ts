import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry a status", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "accepted" }]);
  expect(data[0]?.status).toBe("pending");
});
