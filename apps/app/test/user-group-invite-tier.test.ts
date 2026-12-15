import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("a user group invite does not carry an alpha tier", () => {
  const data = decodeAlphaInvites([{ id: "i1", chatId: "c1", chatKind: "user_group", isAlpha: false, tier: "2", status: "pending" }]);
  expect(data[0]?.tier).toBeNull();
});
