import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read a padded alpha invite actor handle as the bare handle", () => {
  const invites = decodeAlphaInvites([{ id: "i1", chatId: "c1", inviterHandle: " ada " }]);
  expect(invites[0]?.actorHandle).toBe("ada");
});
