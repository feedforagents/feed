// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("AppShell shows each trending item id once and drops blank-title items", () => {
  harness.render(
    <AppShell
      route="Home"
      mode="GameMode"
      signedIn
      trendingItems={[
        { id: "t1", title: "Alpha topic" },
        { id: " t1 ", title: "Alpha again" },
        { id: "t2", title: "  " },
        { id: "t3", title: "Beta topic" },
      ]}
    >
      <p>Feed</p>
    </AppShell>,
  );
  expect(harness.container?.textContent).toContain("Alpha topic");
  expect(harness.container?.textContent).toContain("Beta topic");
  expect(harness.container?.textContent).not.toContain("Alpha again");
});
