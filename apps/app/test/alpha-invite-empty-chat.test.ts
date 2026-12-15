import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite with no chat to join does not read as an invite", () => {
  expect(decodeAlphaInvites({ invites: [{ id: "i1", status: "pending" }] })).toHaveLength(0);
});
