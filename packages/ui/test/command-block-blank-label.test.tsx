// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CommandBlock } from "../src/components/CommandBlock.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to the default CommandBlock labels for blank ones", () => {
  harness.render(<CommandBlock command="ls" label="   " copyLabel="  " />);
  expect(harness.container?.querySelector("pre")?.getAttribute("aria-label")).toBe("Command");
  expect(harness.container?.querySelector("button")?.textContent).toContain("Copy command");
});
it("trims and keeps real CommandBlock labels", () => {
  harness.render(<CommandBlock command="ls" label="  Install  " copyLabel="  Copy install  " />);
  expect(harness.container?.querySelector("pre")?.getAttribute("aria-label")).toBe("Install");
  expect(harness.container?.querySelector("button")?.textContent).toContain("Copy install");
});
