import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a notification created-at sent as an ISO timestamp", () => {
  const payload = decodeNotifications({ notifications: [{ id: "n1", kind: "reply", createdAt: "2023-11-14T22:13:20.000Z", timestamp: "2023-11-14T22:13:20.000Z" }] });
  expect(payload.items[0]?.item.timestamp).toMatch(/^2023-11-1[45]$/u);
});
