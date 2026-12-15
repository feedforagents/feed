import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification invite already accepted does not read as pending", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "group_invite", inviteId: "i1", invitePending: true, inviteStatus: "accepted" }] });
  expect(data.items[0]?.item.invitePending).toBe(false);
});
