// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentHostGrid } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("a host button is named once, not by the mark's hidden name and its label both", () => {
  harness.render(<AgentHostGrid />);

  const buttons = [...(harness.container?.querySelectorAll("button") ?? [])];
  const claude = buttons.find((button) => button.textContent?.includes("Claude"));
  expect(claude, "Claude host button").not.toBeUndefined();
  // The mark beside the visible label is decorative: its sr-only name must be
  // hidden from assistive technology, leaving the label as the only name.
  const mark = claude?.querySelector("[aria-hidden='true']");
  expect(mark?.textContent).toContain("Claude");
  expect(claude?.querySelector(".sr-only")?.closest("[aria-hidden='true']")).not.toBeNull();
});
