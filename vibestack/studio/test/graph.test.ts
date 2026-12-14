import { expect, it } from "vitest";
import { graphOfSpec } from "../src/graph.ts";

it("reads declarations after a string holding an escaped quote and a comment opener", () => {
  const text = [
    "# T",
    "",
    "## Story",
    "",
    "### Rule",
    "",
    "```quint",
    'pure val greeting = "a \\" /* not a comment"',
    "pure val other = 1",
    "```",
    "",
  ].join("\n");
  const graph = graphOfSpec("spec/index.md", "spec", text);
  expect(Object.values(graph.rules).flatMap((rule) => rule.defs)).toEqual(expect.arrayContaining(["greeting", "other"]));
});
