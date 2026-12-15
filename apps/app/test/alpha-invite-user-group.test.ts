import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an invite to a user group does not read as an alpha invite", () => {
  const invites = decodeAlphaInvites({ invites: [{ id: "i1", chatId: "c1", chatKind: "user_group", isAlpha: true, status: "pending" }] });
  expect(invites[0]?.isAlpha).toBe(false);
});
