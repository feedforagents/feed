import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification with no invite does not read as a pending invite", () => {
  const data = decodeNotifications([{ id: "n1", kind: "reply", invitePending: true }]);
  expect(data.items[0]?.item.invitePending).toBe(false);
});
