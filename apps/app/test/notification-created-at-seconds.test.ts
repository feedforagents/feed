import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a notification created-at in seconds as milliseconds", () => {
  const payload = decodeNotifications([{ id: "n1", kind: "like", title: "t", createdAt: 1_700_000_000 }]);
  expect(payload.items[0]?.item.timestamp).toMatch(/^2023-11-1[45]$/u);
});
