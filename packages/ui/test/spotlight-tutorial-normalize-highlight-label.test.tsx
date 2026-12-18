// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SpotlightTutorial } from "../src/components/SpotlightTutorial.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank SpotlightTutorial highlightLabel shows no badge", () => {
  harness.render(
    <SpotlightTutorial
      open
      onOpenChange={() => {}}
      steps={[{ id: "a", title: "Pick", description: "Choose one", highlightLabel: "  " }]}
    />,
  );
  expect(document.body.textContent).toContain("Pick");
  expect(document.body.innerHTML).not.toContain("bg-feed-brand/15");
});
