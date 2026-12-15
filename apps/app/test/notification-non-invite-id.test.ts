import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification that is not an invite does not carry an invite id", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", inviteId: "inv1" }] });
  expect(data.items[0]?.inviteId).toBeNull();
});
