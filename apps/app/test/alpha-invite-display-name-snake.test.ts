import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor name sent as display_name", () => {
  const data = decodeAlphaInvites([{ id: "i1", display_name: "Ada" }]);
  expect(data[0]?.actorDisplayName).toBe("Ada");
});
