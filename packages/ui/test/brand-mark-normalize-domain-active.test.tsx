// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedFullLogo, HouseIcon } from "../src/components/BrandMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads domain/active "false" as off and "true" as on', () => {
  harness.render(<FeedFullLogo domain={"false" as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 353 108");
  harness.render(<FeedFullLogo domain={" TRUE " as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 549 108");
  harness.render(<FeedFullLogo domain />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 549 108");
  harness.render(<HouseIcon active={"false" as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("fill")).toBe("none");
  harness.render(<HouseIcon active={" TRUE " as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("fill")).toBe("currentColor");
  harness.render(<HouseIcon />);
  expect(harness.container?.querySelector("svg")?.getAttribute("fill")).toBe("none");
});
