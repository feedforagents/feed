import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification invite pending flag sent as invite_pending", () => {
  const data = decodeNotifications([{ id: "n-1", kind: "group_invite", invite_pending: true, invite_status: "accepted" }]);
  expect(data.items[0]?.item.invitePending).toBe(true));
});
