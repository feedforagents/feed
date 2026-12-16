import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("a user group invite does not carry an actor handle", () => {
  const data = decodeAlphaInvites([{ id: "i1", chatKind: "user_group", inviterHandle: "alice" }]);
  expect(data[0]?.actorHandle).toBe("user");
});
