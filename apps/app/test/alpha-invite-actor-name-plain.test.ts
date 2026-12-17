import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor name sent as name", () => {
  const data = decodeAlphaInvites([{ id: "i1", name: "Ada Lovelace" }]);
  expect(data[0]?.actorDisplayName).toBe("Ada Lovelace");
});
