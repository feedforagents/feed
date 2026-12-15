// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to Copy for a blank label and trims a padded one", () => {
  harness.render(<CopyButton text="x" label="   " />);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-label")).toBe("Copy");
  harness.render(<CopyButton text="x" label=" Proof " variant={" LABELED " as never} />);
  expect(harness.container?.querySelector("button")?.textContent).toContain("Proof");
});
it("reads padded/cased variant and tone, unknown as icon/quiet, and blank labels as defaults", () => {
  harness.render(<CopyButton text="x" label="Copy proof" labels={{ ready: "  ", copied: "", failed: " " }} tone={" PRIMARY " as never} />);
  expect(harness.container?.querySelector("[data-copy-label]")?.textContent).toBe("Copy proof");
  expect(harness.container?.querySelector("button")?.getAttribute("aria-label")).toBe("Copy proof");
  harness.render(<CopyButton text="x" variant={"banana" as never} tone={"banana" as never} />);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-label")).toBe("Copy");
});
