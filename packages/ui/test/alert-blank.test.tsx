// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Alert } from "../src/components/Alert.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("renders nothing for a blank alert message with no action", () => {
  harness.render(<Alert variant="warn">{"   "}</Alert>);
  expect(harness.container?.querySelector('[role="alert"]')).toBeNull();
  expect(harness.container?.textContent).toBe("");

  harness.render(
    <Alert variant="destructive" action=" ">
      {[" ", null, false]}
    </Alert>,
  );
  expect(harness.container?.querySelector('[role="alert"]')).toBeNull();
});

it("still renders a real message, dropping only a blank action", () => {
  harness.render(
    <Alert variant="warn" action=" ">
      Open positions can liquidate.
    </Alert>,
  );
  const alert = harness.container?.querySelector('[role="alert"]');
  expect(alert?.textContent).toContain("Open positions can liquidate.");
});

it("still renders an action when the message is blank, and a numeric message", () => {
  harness.render(<Alert action={<button type="button">Retry</button>}>{" "}</Alert>);
  expect(harness.container?.querySelector('[role="status"]')?.textContent).toContain("Retry");

  harness.render(<Alert>{0}</Alert>);
  expect(harness.container?.querySelector('[role="status"]')?.textContent).toContain("0");
});
