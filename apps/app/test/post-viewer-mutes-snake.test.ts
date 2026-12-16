import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post muted flag sent as viewer_mutes", () => {
  const data = decodePost({ id: "p-1", viewer_mutes: true });
  expect(data?.card.isMutedAuthor).toBe(true);
});
