import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry an actor handle", () => {
  const data = decodeNotifications([{ id: "n-1", actorHandle: "secret" }]);
  expect(data.items[0]?.item.actorHandle).toBeUndefined();
});
