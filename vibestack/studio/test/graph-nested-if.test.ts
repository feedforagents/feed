import { expect, it } from "vitest";
import { graphOfSpec } from "../src/graph.ts";

const FENCE = "`".repeat(3);

it("a nested if in a transition keeps its own else in the graph", () => {
  const text = [
    "# Tally",
    "",
    "## Story: Publish a tally",
    "",
    "### A ready tally is published or archived, and an unready one stays a draft",
    "",
    `${FENCE}quint`,
    "type Status = Draft | Published | Archived",
    "type State = { status: Status }",
    "pure val initial: State = { status: Draft }",
    "pure def canPublish(s: State): bool = s.status == Draft",
    "pure def publish(s: State, ready: bool, urgent: bool): State = if (ready) if (urgent) { ...s, status: Published } else { ...s, status: Archived } else { ...s, status: Draft }",
    FENCE,
    "",
  ].join("\n");
  const graph = graphOfSpec("spec/index.md", "spec", text);
  const edges = graph.edges.filter((edge) => edge.name === "publish")
    .map((edge) => [edge.from, edge.to, edge.condition]).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
  expect(edges).toEqual([
    ["Draft", "Archived", "ready and not(urgent)"],
    ["Draft", "Draft", "not(ready)"],
    ["Draft", "Published", "ready and urgent"],
  ]);
});
