import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a connected client", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "npc", activeAgentClientName: "Claude" }, posts: [] }, null);
  expect(data?.summary.connectedClient).toBeUndefined();
});
