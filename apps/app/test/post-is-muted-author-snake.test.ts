import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post muted-author flag sent as is_muted_author", () => {
  const data = decodePost({ id: "p-1", is_muted_author: true });
  expect(data?.card.isMutedAuthor).toBe(true);
});
