import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor avatar sent as avatar_url", () => {
  const data = decodeNotifications([{ id: "n1", avatar_url: "https://example.com/a.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBe("https://example.com/a.png");
});
