import { expect, it } from "vitest";
import { graphOfSpec } from "../src/graph.ts";

const FENCE = "`".repeat(3);

it("a guard that compares the status the other way round names its states", () => {
  const text = [
    "# Tally",
    "",
    "## Story: Archive a tally",
    "",
    "### Only a published tally is archived, and a tally that is not a draft can retire",
    "",
    `${FENCE}quint`,
    "type Status = Draft | Published | Archived",
    "type State = { status: Status }",
    "pure val initial: State = { status: Draft }",
    "pure def canArchive(s: State): bool = Published == s.status",
    "pure def archive(s: State): State = { ...s, status: Archived }",
    "pure def canRetire(s: State): bool = Draft != s.status",
    "pure def retire(s: State): State = { ...s, status: Draft }",
    FENCE,
    "",
  ].join("\n");
  const graph = graphOfSpec("spec/index.md", "spec", text);
  const from = (name: string) => graph.edges.filter((edge) => edge.name === name).map((edge) => edge.from).sort();
  expect(from("archive")).toEqual(["Published"]);
  expect(from("retire")).toEqual(["Archived", "Published"]);
});
