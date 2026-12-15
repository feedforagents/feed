import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a thread parent that is the post itself does not read as a parent", () => {
  const thread = decodePostThread({ post: { id: "p1", authorHandle: "a", content: "x" }, parentPost: { id: "p1", authorHandle: "a", content: "x" } });
  expect(thread?.parentPost).toBeNull();
  expect(thread?.ancestors).toHaveLength(0);
});
