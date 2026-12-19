// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SpotlightTutorial } from "../src/components/SpotlightTutorial.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("SpotlightTutorial counts each step id once and drops blank-title steps", () => {
  harness.render(
    <SpotlightTutorial
      open
      onOpenChange={() => {}}
      steps={[
        { id: "pick", title: "Pick", description: "First." },
        { id: " pick ", title: "Pick again", description: "Duplicate." },
        { id: "blank", title: "  ", description: "Blank." },
        { id: "trade", title: "Trade", description: "Second." },
      ]}
    />,
  );
  expect(document.body.textContent).toContain("1 / 2");
  expect(document.body.textContent).toContain("Pick");
  expect(document.body.textContent).not.toContain("Pick again");
});
