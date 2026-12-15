// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { RankBadge } from "../src/components/RankBadge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads RankBadge showLabel "false" as icon-only and keeps the default label', () => {
  harness.render(<RankBadge rank={1} showLabel={"false" as never} />);
  expect(harness.container?.textContent).not.toContain("1st Place");
  expect(harness.container?.querySelector('[aria-label="1st Place"]')).not.toBeNull();
  harness.render(<RankBadge rank={1} showLabel={" TRUE " as never} />);
  expect(harness.container?.textContent).toContain("1st Place");
  harness.render(<RankBadge rank={1} />);
  expect(harness.container?.textContent).toContain("1st Place");
  harness.render(<RankBadge rank={1} showLabel={false} />);
  expect(harness.container?.textContent).not.toContain("1st Place");
});
