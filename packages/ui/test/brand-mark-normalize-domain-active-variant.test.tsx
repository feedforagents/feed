// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { BrandMark, FeedFullLogo, HouseIcon } from "../src/components/BrandMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads BrandMark variant/domain/active string values as the lockup they name', () => {
  harness.render(<BrandMark variant={" ICON " as never} />);
  expect(harness.container?.innerHTML).not.toContain("353");
  harness.render(<BrandMark variant={" DOMAIN " as never} />);
  expect(harness.container?.innerHTML).toContain("549");
  harness.render(<FeedFullLogo domain={"false" as never} />);
  expect(harness.container?.innerHTML).toContain("353");
  harness.render(<HouseIcon active={"false" as never} />);
  expect(harness.container?.innerHTML).toContain('fill="none"');
  harness.render(<HouseIcon active={" TRUE " as never} />);
  expect(harness.container?.innerHTML).toContain('fill="currentColor"');
});
