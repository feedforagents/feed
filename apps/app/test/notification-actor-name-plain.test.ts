import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor name sent as name", () => {
  const data = decodeNotifications([{ id: "n1", name: "Ada Lovelace" }]);
  expect(data.items[0]?.item.actorName).toBe("Ada Lovelace");
});
