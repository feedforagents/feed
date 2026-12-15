import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a notification invite-pending sent as a string or number", () => {
  const payload = decodeNotifications([
    { id: "n1", kind: "reply", invitePending: "true" },
    { id: "n2", kind: "reply", invitePending: 1 },
    { id: "n3", kind: "reply", invitePending: "false", inviteStatus: "pending" },
  ]);
  expect(payload.items.map((i) => i.item.invitePending)).toEqual([true, true, false]);
});
