import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post liked flag sent as liked_by_viewer", () => {
  const data = decodePost({ id: "p-1", liked_by_viewer: true });
  expect(data?.card.liked).toBe(true);
});
