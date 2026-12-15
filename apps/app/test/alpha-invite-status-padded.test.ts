import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read a padded alpha invite status as the status it names", () => {
  const invites = decodeAlphaInvites([{ id: "i1", status: " pending " }]);
  expect(invites).toHaveLength(1);
  expect(invites[0]?.status).toBe("pending");
});
