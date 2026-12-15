import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read a padded alpha invite id and chat id as the bare ids", () => {
  const invites = decodeAlphaInvites([{ id: " inv1 ", chatId: " chat1 ", status: "pending" }]);
  expect(invites[0]?.id).toBe("inv1");
  expect(invites[0]?.chatId).toBe("chat1");
});
