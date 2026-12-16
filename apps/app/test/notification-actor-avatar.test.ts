import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry an actor avatar", () => {
  const data = decodeNotifications([{ id: "n-1", actorAvatarUrl: "https://x/y.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBeUndefined();
});
