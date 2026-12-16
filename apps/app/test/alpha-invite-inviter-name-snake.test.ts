import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite inviter name sent as inviter_display_name", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "pending", inviter_display_name: "Alpha One" }]);
  expect(data[0]?.actorDisplayName).toBe("Alpha One"));
});
