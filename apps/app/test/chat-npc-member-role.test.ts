import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("an npc chat member does not read as owner or admin", () => {
  const data = decodeChats([{ id: "c1", kind: "group", members: [{ memberId: "u2", handle: "npc1", memberKind: "npc", role: "owner" }] }], "u1");
  expect(data[0]?.members[0]?.role).toBe("member");
});
