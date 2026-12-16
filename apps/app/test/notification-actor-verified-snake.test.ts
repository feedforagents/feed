import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor verified flag sent as actor_is_verified", () => {
  const data = decodeNotifications([{ id: "n-1", kind: "reply", actor_is_verified: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(true));
});
