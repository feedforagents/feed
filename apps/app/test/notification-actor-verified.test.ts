import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification actor does not read as verified", () => {
  const data = decodeNotifications([{ id: "n-1", actorIsVerified: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(false);
});
