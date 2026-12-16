import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("a user group invite does not carry an actor avatar", () => {
  const data = decodeAlphaInvites([{ id: "i1", chatKind: "user_group", isAlpha: false, actorAvatarUrl: "https://img", status: "pending" }]);
  expect(data[0]?.actorAvatarUrl).toBeNull();
});
