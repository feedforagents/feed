import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification invite pending with no invite or chat reads as not pending", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "group_invite", invitePending: true }] });
  expect(data.items[0]?.item.invitePending).toBe(false);
});
