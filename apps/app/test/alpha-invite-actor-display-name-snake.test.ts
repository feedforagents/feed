import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor name sent as actor_display_name", () => {
  const data = decodeAlphaInvites([{ id: "i-1", actor_display_name: "Alpha A" }]);
  expect(data[0]?.actorDisplayName).toBe("Alpha A");
});
