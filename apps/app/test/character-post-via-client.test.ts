import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a character post does not carry a via-client name", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", authorKind: "npc", viaClientName: "Claude" });
  expect(data?.card.viaClientName).toBeUndefined();
});
