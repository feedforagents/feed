import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat message sender kind as the kind it names", () => {
  expect(decodeChatMessages([{ id: "m1", senderKind: " npc ", content: "hi" }], "me")[0]?.isNpc).toBe(true);
  expect(decodeChatMessages([{ id: "m1", senderKind: "user", content: "hi" }], "me")[0]?.isNpc).toBe(false);
});
