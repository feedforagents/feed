import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post following flag sent as viewer_follows", () => {
  const data = decodePost({ id: "p-1", viewer_follows: true });
  expect(data?.card.isFollowingAuthor).toBe(true);
});
