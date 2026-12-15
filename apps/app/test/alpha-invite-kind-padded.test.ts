import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read a padded alpha invite kind as the kind it names", () => {
  const invites = decodeAlphaInvites([
    { id: "i1", chatKind: " user_group ", status: "pending" },
  ]);
  expect(invites[0]?.chatKind).toBe("user_group");
  expect(invites[0]?.isAlpha).toBe(false);
});
