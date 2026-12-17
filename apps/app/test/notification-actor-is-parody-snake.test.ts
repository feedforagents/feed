import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor parody flag sent as actor_is_parody", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", actor_is_parody: true }] });
  expect(data.items[0]?.actorIsVerified).toBe(true);
});
