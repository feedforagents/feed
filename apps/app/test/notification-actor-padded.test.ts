import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification actor name and avatar as the values they name", () => {
  const p = decodeNotifications([{ id: "n1", actorName: " Ada ", actorAvatarUrl: " https://example.com/a.png " }]);
  expect(p.items[0]?.item.actorName).toBe("Ada");
  expect(p.items[0]?.item.actorAvatarUrl).toBe("https://example.com/a.png");
});
