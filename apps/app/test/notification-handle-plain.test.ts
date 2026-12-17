import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor handle sent as handle", () => {
  const data = decodeNotifications([{ id: "n1", handle: "ada" }]);
  expect(data.items[0]?.item.actorHandle).toBe("ada");
});
