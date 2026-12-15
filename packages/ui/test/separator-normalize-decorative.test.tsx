// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Separator } from "../src/components/Separator.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads decorative "false" as a real separator and keeps the decorative default', () => {
  harness.render(<Separator decorative={"false" as never} />);
  expect(harness.container?.querySelector('[role="separator"]')?.getAttribute("aria-orientation")).toBe("horizontal");
  harness.render(<Separator decorative={false} />);
  expect(harness.container?.querySelector('[role="separator"]')).not.toBeNull();
  harness.render(<Separator decorative={" TRUE " as never} />);
  expect(harness.container?.querySelector('[role="separator"]')).toBeNull();
  harness.render(<Separator />);
  expect(harness.container?.querySelector('[role="separator"]')).toBeNull();
});
