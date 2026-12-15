import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a parody notification actor does not read as verified", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", actorIsParody: true }] });
  expect(data.items[0]?.actorIsVerified).toBe(false);
});
