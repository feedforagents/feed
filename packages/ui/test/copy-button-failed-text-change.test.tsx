// @vitest-environment happy-dom
import { act } from "react";
import { expect, test } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const labels = { ready: "Copy", copied: "Copied", failed: "Copy failed" };

test("a failed copy does not stay failed after the text to copy changes", async () => {
  const onCopy = () => Promise.reject(new Error("denied"));
  harness.render(<CopyButton text="first" labels={labels} onCopy={onCopy} />);
  const button = harness.container?.querySelector("button");
  expect(button).not.toBeNull();
  await act(async () => {
    button?.click();
  });
  expect(button?.dataset.copy).toBe("CopyFailed");
  harness.render(<CopyButton text="second" labels={labels} onCopy={onCopy} />);
  expect(harness.container?.querySelector("button")?.dataset.copy).toBe("Ready");
  expect(harness.container?.textContent).not.toContain("Copy failed");
});
