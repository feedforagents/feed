import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a thread reply that is its parent does not read as a reply", () => {
  const thread = decodePostThread({ post: { id: "p1", authorHandle: "a", content: "x" }, parentPost: { id: "p0", authorHandle: "b", content: "y" }, replies: [{ id: "p0", authorHandle: "b", content: "y" }] });
  expect(thread?.replies).toHaveLength(0);
});
