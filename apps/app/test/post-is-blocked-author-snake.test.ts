import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post blocked-author flag sent as is_blocked_author", () => {
  const data = decodePost({ id: "p-1", is_blocked_author: true });
  expect(data?.card.isBlockedAuthor).toBe(true);
});
