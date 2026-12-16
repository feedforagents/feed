import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite inviter handle sent as inviter_handle", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "pending", inviter_handle: "alpha" }]);
  expect(data[0]?.actorHandle).toBe("alpha"));
});
