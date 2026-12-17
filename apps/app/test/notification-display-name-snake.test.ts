import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor name sent as display_name", () => {
  const data = decodeNotifications([{ id: "n1", display_name: "Ada" }]);
  expect(data.items[0]?.item.actorName).toBe("Ada");
});
