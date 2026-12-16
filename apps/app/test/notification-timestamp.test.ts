import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry a timestamp label of its own", () => {
  const data = decodeNotifications([{ id: "n-1", timestamp: "Secret" }]);
  expect(data.items[0]?.item.timestamp).toBe("just now");
});
