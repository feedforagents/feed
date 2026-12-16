import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry an actor avatar", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", actorAvatarUrl: "a.png" }]);
  expect(data[0]?.actorAvatarUrl).toBeNull();
});
