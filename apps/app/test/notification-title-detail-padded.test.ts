import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification title and detail as the text they name", () => {
  const payload = decodeNotifications([{ id: "n1", title: " Hi ", body: " Detail " }]);
  expect(payload.items[0]?.item.title).toBe("Hi");
  expect(payload.items[0]?.item.detail).toBe("Detail");
});
