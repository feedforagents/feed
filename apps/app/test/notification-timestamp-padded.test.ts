import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification timestamp as the time it names", () => {
  const payload = decodeNotifications([{ id: "n1", kind: "like", timestamp: " 5m " }]);
  expect(payload.items[0]?.item.timestamp).toBe("5m");
});
