// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentHostGrid } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const buttons = () => [...(harness.container?.querySelectorAll("button") ?? [])] as HTMLButtonElement[];
it('reads AgentHostGrid disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<AgentHostGrid disabled={"false" as never} />);
  expect(buttons().length).toBeGreaterThan(0);
  expect(buttons().every((b) => !b.disabled)).toBe(true);
  harness.render(<AgentHostGrid disabled={" TRUE " as never} />);
  expect(buttons().every((b) => b.disabled)).toBe(true);
  harness.render(<AgentHostGrid disabled />);
  expect(buttons().every((b) => b.disabled)).toBe(true);
  harness.render(<AgentHostGrid />);
  expect(buttons().every((b) => !b.disabled)).toBe(true);
});
