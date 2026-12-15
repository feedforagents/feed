import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a thread reply that is the post itself does not read as a reply", () => {
  const thread = decodePostThread({ post: { id: "p1", authorHandle: "a", content: "x" }, replies: [{ id: "p1", authorHandle: "a", content: "x" }] });
  expect(thread?.replies).toHaveLength(0);
});
