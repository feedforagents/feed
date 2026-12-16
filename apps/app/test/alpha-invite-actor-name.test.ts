import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry an actor display name", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", inviterDisplayName: "Bobby" }]);
  expect(data[0]?.actorDisplayName).toBe("Character");
});
