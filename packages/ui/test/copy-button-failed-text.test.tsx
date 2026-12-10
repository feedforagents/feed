// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const labels = { ready: "Copy", copied: "Copied", failed: "Select text" };
const refuse = () => Promise.reject(new Error("Clipboard denied"));

function copyButton(): HTMLButtonElement {
  const button = harness.container?.querySelector<HTMLButtonElement>("button[data-copy]");
  if (!button) throw new Error("copy button missing");
  return button;
}

it('clears the failed copy indicator when the text changes (spec/app/onboarding.md, "Story: Sign in through the Phone SMS door, AI Agent SKILL.md door, or Reviewer link")', async () => {
  harness.render(<CopyButton text="prompt-A" onCopy={refuse} labels={labels} />);
  await act(async () => {
    copyButton().click();
  });
  expect(copyButton().dataset.copy).toBe("CopyFailed");
  expect(copyButton().textContent).toContain("Select text");

  harness.render(<CopyButton text="prompt-B" onCopy={refuse} labels={labels} />);
  expect(copyButton().dataset.copy).toBe("Ready");
  expect(copyButton().textContent).toContain("Copy");
  expect(copyButton().textContent).not.toContain("Select text");
});
