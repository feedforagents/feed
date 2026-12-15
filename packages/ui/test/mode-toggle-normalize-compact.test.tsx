// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ModeToggle } from "../src/components/ModeToggle.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads compact/hasAtRiskOpenPositions "false" as off and "true" as on', () => {
  harness.render(<ModeToggle mode="SocialMode" compact={"false" as never} hasAtRiskOpenPositions={"false" as never} />);
  expect(harness.container?.textContent).toContain("Presentation mode");
  expect(harness.container?.textContent).not.toContain("You still hold open positions");
  harness.render(<ModeToggle mode="SocialMode" compact={" TRUE " as never} />);
  expect(harness.container?.textContent).not.toContain("Presentation mode");
  harness.render(<ModeToggle mode="SocialMode" hasAtRiskOpenPositions={" TRUE " as never} />);
  expect(harness.container?.textContent).toContain("You still hold open positions");
  harness.render(<ModeToggle mode="SocialMode" compact hasAtRiskOpenPositions />);
  expect(harness.container?.textContent).not.toContain("Presentation mode");
  harness.render(<ModeToggle mode="SocialMode" />);
  expect(harness.container?.textContent).toContain("Presentation mode");
  expect(harness.container?.textContent).not.toContain("You still hold open positions");
});
