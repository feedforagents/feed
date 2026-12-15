// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = () => harness.container?.textContent?.includes("Panel B");
const view = (forceMount: unknown) => (
  <Tabs defaultValue="a">
    <TabsList><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList>
    <TabsContent value="a">Panel A</TabsContent>
    <TabsContent value="b" forceMount={forceMount as never}>Panel B</TabsContent>
  </Tabs>
);
it('reads TabsContent forceMount "false" as unmounted and "true" as mounted', () => {
  harness.render(view("false"));
  expect(panel()).toBe(false);
  harness.render(view(" TRUE "));
  expect(panel()).toBe(true);
  harness.render(view(true));
  expect(panel()).toBe(true);
  harness.render(view(undefined));
  expect(panel()).toBe(false);
});
