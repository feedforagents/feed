import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor handle sent as handle", () => {
  const data = decodeAlphaInvites([{ id: "i1", handle: "ada" }]);
  expect(data[0]?.actorHandle).toBe("ada");
});
