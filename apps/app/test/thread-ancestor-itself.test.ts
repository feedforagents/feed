import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a thread ancestor that is the post itself does not read as an ancestor", () => {
  const thread = decodePostThread({ post: { id: "p1", authorHandle: "a", content: "x" }, ancestors: [{ id: "p1", authorHandle: "a", content: "x" }] });
  expect(thread?.ancestors).toHaveLength(0);
});
