// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderTabs(orientation: unknown, activationMode: unknown) {
  harness.render(
    <Tabs defaultValue="a" orientation={orientation as never} activationMode={activationMode as never}>
      <TabsList>
        <TabsTrigger value="a">Alpha</TabsTrigger>
        <TabsTrigger value="b">Beta</TabsTrigger>
      </TabsList>
      <TabsContent value="a">Panel A</TabsContent>
      <TabsContent value="b">Panel B</TabsContent>
    </Tabs>,
  );
  return harness.container?.querySelector('[role="tablist"]');
}
it("normalizes a padded or cased orientation", () => {
  expect(renderTabs(" VERTICAL ", " MANUAL ")?.getAttribute("aria-orientation")).toBe("vertical");
  expect(renderTabs("horizontal", "automatic")?.getAttribute("aria-orientation")).toBe("horizontal");
});
it("falls back to horizontal for an unknown orientation", () => {
  expect(renderTabs("diagonal", "bogus")?.getAttribute("aria-orientation")).toBe("horizontal");
  expect(renderTabs(undefined, undefined)?.getAttribute("aria-orientation")).toBe("horizontal");
});
