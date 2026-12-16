import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor handle sent as actor_handle", () => {
  const data = decodeAlphaInvites([{ id: "i-1", actor_handle: "alpha" }]);
  expect(data[0]?.actorHandle).toBe("alpha");
});
