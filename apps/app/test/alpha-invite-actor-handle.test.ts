import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry an actor handle", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", inviterHandle: "bot" }]);
  expect(data[0]?.actorHandle).toBe("user");
});
