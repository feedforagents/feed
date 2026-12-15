// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ModeToggle } from "../src/components/ModeToggle.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const toggle = () => harness.container?.querySelector('[role="switch"]') as HTMLButtonElement | undefined;
it('reads disabled/loading "false" as unblocked and "true" as blocked', () => {
  harness.render(<ModeToggle mode="GameMode" compact disabled={"false" as never} loading={"false" as never} />);
  expect(toggle()?.disabled).toBe(false);
  expect(toggle()?.getAttribute("aria-busy")).toBeNull();
  harness.render(<ModeToggle mode="GameMode" compact loading={" TRUE " as never} />);
  expect(toggle()?.disabled).toBe(true);
  expect(toggle()?.getAttribute("aria-busy")).toBe("true");
  harness.render(<ModeToggle mode="GameMode" compact disabled />);
  expect(toggle()?.disabled).toBe(true);
  harness.render(<ModeToggle mode="GameMode" compact />);
  expect(toggle()?.disabled).toBe(false);
});
