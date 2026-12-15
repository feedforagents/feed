// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const sheetOpen = () => document.body.textContent?.includes("Join Feed") ?? false;
it('reads JoinSheet open/defaultOpen "false" as closed and "true" as open', () => {
  harness.render(<JoinSheet open={"false" as never} />);
  expect(sheetOpen()).toBe(false);
  harness.render(<JoinSheet open={" TRUE " as never} />);
  expect(sheetOpen()).toBe(true);
  harness.render(<JoinSheet defaultOpen={"false" as never} />);
  expect(sheetOpen()).toBe(false);
});
