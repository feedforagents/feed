// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CommandBlock } from "../src/components/CommandBlock.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("falls back to the default labels for blank label and copyLabel", () => {
  harness.render(<CommandBlock command="feed --help" label="   " copyLabel="" />);
  expect(harness.container?.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe("Command");
  expect(harness.container?.querySelector("button")?.textContent).toContain("Copy command");
});

it("falls back to the default copy label in the inline layout", () => {
  harness.render(<CommandBlock command="feed --help" label="" copyLabel="   " layout="inline" />);
  expect(harness.container?.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe("Command");
  expect(harness.container?.querySelector("button")?.getAttribute("aria-label")).toBe("Copy command");
});

it("keeps real labels exactly as given", () => {
  harness.render(<CommandBlock command="feed --help" label="Install command" copyLabel="Copy install command" />);
  expect(harness.container?.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe("Install command");
  expect(harness.container?.querySelector("button")?.textContent).toContain("Copy install command");
});
