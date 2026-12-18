// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { LoadFailedState, shouldShowFirstLoadRetry } from "../src/components/LoadFailedState.tsx";
import { clickButton } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

test("the retry state shows only for a failed first load with nothing on screen", () => {
  expect(shouldShowFirstLoadRetry({ loadFailed: true, hasContent: false })).toBe(true);
  expect(shouldShowFirstLoadRetry({ loadFailed: true, loading: true, hasContent: false })).toBe(false);
  expect(shouldShowFirstLoadRetry({ loadFailed: true, hasContent: true })).toBe(false);
  expect(shouldShowFirstLoadRetry({ loadFailed: false, hasContent: false })).toBe(false);
});

test("the retry state names what failed and retries on click", () => {
  let retries = 0;
  harness.render(
    <LoadFailedState
      title="Couldn't load posts"
      onRetry={() => {
        retries += 1;
      }}
    />,
  );
  expect(harness.container?.textContent).toContain("Couldn't load posts");
  clickButton("Retry");
  expect(retries).toBe(1);
});

test("the retry state without a retry handler shows no button", () => {
  harness.render(<LoadFailedState title="Couldn't load messages" />);
  expect(harness.container?.textContent).toContain("Couldn't load messages");
  expect(harness.container?.querySelector("button")).toBeNull();
});
