import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor parody flag sent as is_parody", () => {
  const data = decodeNotifications([{ id: "n1", is_parody: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(true);
});
