import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry a detail", () => {
  const data = decodeNotifications([{ id: "n-1", detail: "Secret" }]);
  expect(data.items[0]?.item.detail).toBeUndefined();
});
