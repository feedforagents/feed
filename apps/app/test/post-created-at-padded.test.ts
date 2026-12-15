import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post created-at label as the time it names", () => {
  expect(decodePost({ id: "p1", createdAt: " 2h ago " })?.card.createdAt).toBe("2h ago");
});
