import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("a user group invite does not carry an actor display name", () => {
  const data = decodeAlphaInvites([{ id: "i1", chatKind: "user_group", inviterDisplayName: "Alice" }]);
  expect(data[0]?.actorDisplayName).toBe("Member");
});
