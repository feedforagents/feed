import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a parody actor does not read as verified in a notification", () => {
  const data = decodeNotifications([{ id: "n1", kind: "reply", actorIsParody: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(false);
});
