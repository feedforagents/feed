// @vitest-environment happy-dom
import type { ReactElement } from "react";
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderButton(node: ReactElement) {
  harness.render(node);
  return harness.container?.querySelector("button");
}

it("falls back to the default accessible name for a blank icon label", () => {
  const button = renderButton(<CopyButton text="0xabc" label="   " />);
  expect(button?.getAttribute("aria-label")).toBe("Copy");
});

it("shows the default label instead of a blank labeled button", () => {
  const button = renderButton(<CopyButton text="0xabc" label="  " variant="labeled" />);
  expect(button?.textContent).toContain("Copy");
});

it("falls back for a blank ready label while keeping a real accessible name", () => {
  const button = renderButton(
    <CopyButton text="0xabc" label="Copy address" labels={{ ready: " ", copied: "Copied", failed: "Copy failed" }} />,
  );
  expect(button?.getAttribute("aria-label")).toBe("Copy address");
  expect(button?.querySelector("[data-copy-label]")?.textContent).toBe("Copy address");
});

it("keeps real labels unchanged", () => {
  const button = renderButton(
    <CopyButton text="0xabc" label="Copy address" labels={{ ready: "Copy it", copied: "Done", failed: "Retry" }} />,
  );
  expect(button?.getAttribute("aria-label")).toBe("Copy address");
  expect(button?.querySelector("[data-copy-label]")?.textContent).toBe("Copy it");
});
