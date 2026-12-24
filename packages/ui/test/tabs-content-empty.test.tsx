// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsContent } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty TabsContent panel renders nothing", () => {
  harness.render(<Tabs defaultValue="a"><TabsContent value="a">{null}</TabsContent></Tabs>);
  expect(harness.container?.querySelector('[role="tabpanel"]')).toBeNull();
  harness.render(<Tabs defaultValue="a"><TabsContent value="a">   </TabsContent></Tabs>);
  expect(harness.container?.querySelector('[role="tabpanel"]')).toBeNull();
  harness.render(<Tabs defaultValue="a"><TabsContent value="a">Overview</TabsContent></Tabs>);
  expect(harness.container?.textContent).toContain("Overview");
});
