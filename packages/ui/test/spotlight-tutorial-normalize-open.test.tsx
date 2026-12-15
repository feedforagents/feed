// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SpotlightTutorial } from "../src/components/SpotlightTutorial.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads SpotlightTutorial open "false" as closed and "true" as open', () => {
  harness.render(<SpotlightTutorial open={"false" as never} onOpenChange={() => {}} />);
  expect(document.body.textContent).not.toContain("Pick a Market");
  harness.render(<SpotlightTutorial open={" TRUE " as never} onOpenChange={() => {}} />);
  expect(document.body.textContent).toContain("Pick a Market");
  harness.render(<SpotlightTutorial open={false} onOpenChange={() => {}} />);
  expect(document.body.textContent).not.toContain("Pick a Market");
});
