// @vitest-environment happy-dom
import { act } from "react";
import { expect, test } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const labels = { ready: "Copy", copied: "Copied", failed: "Copy failed" };

test("a failed copy stops claiming failure once the text to copy changes", async () => {
  const refuse = () => Promise.reject(new Error("denied"));
  harness.render(<CopyButton text="first" onCopy={refuse} labels={labels} />);
  const button = harness.container?.querySelector<HTMLButtonElement>("button");
  expect(button).not.toBeNull();
  await act(async () => {
    button?.click();
  });
  expect(button?.dataset.copy).toBe("CopyFailed");
  expect(button?.textContent).toContain("Copy failed");

  harness.render(<CopyButton text="second" onCopy={refuse} labels={labels} />);
  expect(button?.dataset.copy).toBe("Ready");
  expect(button?.textContent).toContain("Copy");
  expect(button?.textContent).not.toContain("Copy failed");
});
