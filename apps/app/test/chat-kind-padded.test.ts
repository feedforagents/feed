import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a padded chat kind as the kind it names", () => {
  expect(decodeChats([{ id: "c1", kind: " user_group ", title: "G", members: [] }], "me")[0]?.chatType).toBe("UserGroup");
  expect(decodeChats([{ id: "c1", kind: " npc_alpha ", title: "A", members: [] }], "me")[0]?.chatType).toBe("NpcAlpha");
  expect(decodeChats([{ id: "c1", kind: "direct", title: "D", members: [] }], "me")[0]?.chatType).toBe("Direct");
});
