// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const button = () => harness.container?.querySelector("button") as HTMLButtonElement | undefined;
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<CopyButton text="x" disabled={"false" as never} />);
  expect(button()?.disabled).toBe(false);
  harness.render(<CopyButton text="x" disabled={" TRUE " as never} />);
  expect(button()?.disabled).toBe(true);
  harness.render(<CopyButton text="x" disabled />);
  expect(button()?.disabled).toBe(true);
  harness.render(<CopyButton text="x" />);
  expect(button()?.disabled).toBe(false);
});
