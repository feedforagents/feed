// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsList, TabsTrigger } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (disabled: unknown) => (
  <Tabs defaultValue="day">
    <TabsList>
      <TabsTrigger value="day" disabled={disabled as never}>Day</TabsTrigger>
      <TabsTrigger value="week">Week</TabsTrigger>
    </TabsList>
  </Tabs>
);
const trigger = () => [...document.querySelectorAll('[role="tab"]')].find((t) => t.textContent === "Day") as HTMLButtonElement | undefined;
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(panel("false"));
  expect(trigger()?.disabled).toBe(false);
  harness.render(panel(" TRUE "));
  expect(trigger()?.disabled).toBe(true);
  harness.render(panel(true));
  expect(trigger()?.disabled).toBe(true);
  harness.render(panel(undefined));
  expect(trigger()?.disabled).toBe(false);
});
