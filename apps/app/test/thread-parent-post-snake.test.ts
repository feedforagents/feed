import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("reads a thread parent post sent as parent_post", () => {
  const data = decodePostThread({ post: { id: "p-2" }, parent_post: { id: "p-1" } });
  expect(data?.parentPost?.card.id).toBe("p-1");
});
