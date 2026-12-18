// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Badge } from "../src/components/Badge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty Badge pill renders nothing", () => {
  harness.render(<Badge>{null}</Badge>);
  expect(harness.container?.querySelector('span')).toBeNull();
  harness.render(<Badge>   </Badge>);
  expect(harness.container?.querySelector('span')).toBeNull();
  harness.render(<Badge>Live</Badge>);
  expect(harness.container?.textContent).toContain("Live");
});
