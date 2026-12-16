import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification that is not a group invite does not carry an invite id", () => {
  const data = decodeNotifications([{ id: "n1", kind: "like", inviteId: "i1" }]);
  expect(data.items[0]?.inviteId).toBeNull();
});
