import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post blocked flag sent as viewer_blocks", () => {
  const data = decodePost({ id: "p-1", viewer_blocks: true });
  expect(data?.card.isBlockedAuthor).toBe(true);
});
