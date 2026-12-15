// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const btn = () => harness.container?.querySelector("button");
it('reads aria-disabled/aria-busy "false" as absent and padded "true" as true', () => {
  harness.render(<CopyButton text="x" aria-disabled={"false" as never} aria-busy={"false" as never} />);
  expect(btn()?.getAttribute("aria-disabled")).toBeNull();
  expect(btn()?.getAttribute("aria-busy")).toBeNull();
  harness.render(<CopyButton text="x" aria-disabled={" TRUE " as never} aria-busy={" TRUE " as never} />);
  expect(btn()?.getAttribute("aria-disabled")).toBe("true");
  expect(btn()?.getAttribute("aria-busy")).toBe("true");
  harness.render(<CopyButton text="x" aria-disabled aria-busy />);
  expect(btn()?.getAttribute("aria-disabled")).toBe("true");
  expect(btn()?.getAttribute("aria-busy")).toBe("true");
  harness.render(<CopyButton text="x" />);
  expect(btn()?.getAttribute("aria-disabled")).toBeNull();
});
