// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Avatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads decorative "false" as a named image and keeps the decorative default', () => {
  harness.render(<Avatar name="Ada" decorative={"false" as never} />);
  expect(harness.container?.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Ada");
  harness.render(<Avatar name="Ada" decorative={false} />);
  expect(harness.container?.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Ada");
  harness.render(<Avatar name="Ada" decorative={" TRUE " as never} />);
  expect(harness.container?.querySelector('[aria-hidden="true"]')).not.toBeNull();
  expect(harness.container?.querySelector('[role="img"]')).toBeNull();
  harness.render(<Avatar name="Ada" />);
  expect(harness.container?.querySelector('[aria-hidden="true"]')).not.toBeNull();
});
