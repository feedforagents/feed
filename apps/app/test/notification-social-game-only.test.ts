import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a social notification does not read as game only", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", isGameOnly: true }] });
  expect(data.items[0]?.isGameOnly).toBe(false);
});
