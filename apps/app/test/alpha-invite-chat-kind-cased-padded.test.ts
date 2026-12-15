import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read an alpha invite chat kind with any casing or padding", () => {
  const invites = decodeAlphaInvites([{ id: "i1", chatId: "c1", chatKind: " User_Group ", status: "pending" }]);
  expect(invites[0]?.chatKind).toBe("user_group");
  expect(invites[0]?.isAlpha).toBe(false);
});
