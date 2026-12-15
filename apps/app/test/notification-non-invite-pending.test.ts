import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification that is not an invite does not read as invite pending", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "like", inviteId: "i1", invitePending: true }] });
  expect(data.items[0]?.item.invitePending).toBe(false);
});
