import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification invite pending reads from its invite status", () => {
  const payload = decodeNotifications([{ id: "n1", kind: "group_invite", invitePending: true, inviteStatus: "accepted" }]);
  expect(payload.items[0]?.item.invitePending).toBe(false);
});
