import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry an actor name", () => {
  const data = decodeNotifications([{ id: "n-1", actorName: "Secret" }]);
  expect(data.items[0]?.item.actorName).toBeUndefined();
});
