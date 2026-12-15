import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification kind as the kind it names", () => {
  expect(decodeNotifications([{ id: "n1", kind: " like " }]).items[0]?.kind).toBe("SocialLike");
  expect(decodeNotifications([{ id: "n1", kind: "like" }]).items[0]?.kind).toBe("SocialLike");
});
