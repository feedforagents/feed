// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsList, TabsTrigger } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTabs(listVariant: unknown, triggerVariant?: unknown) {
  harness.render(
    <Tabs defaultValue="a">
      <TabsList variant={listVariant as never}>
        <TabsTrigger value="a" variant={triggerVariant as never}>
          A
        </TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  return {
    list: harness.container?.querySelector('[role="tablist"]'),
    trigger: harness.container?.querySelector('[role="tab"]'),
  };
}

it("normalizes a miscased or padded underline variant for list and trigger", () => {
  const { list, trigger } = renderTabs(" UNDERLINE ");
  expect(list?.className).toContain("border-b");
  expect(trigger?.className).toContain("after:bg-transparent");
});

it("falls back to pills for an unknown variant", () => {
  const { list, trigger } = renderTabs("bogus");
  expect(list?.className).toContain("bg-muted");
  expect(trigger?.className).toContain("data-[state=active]:bg-background");
});

it("normalizes a trigger variant override and keeps known variants", () => {
  const { trigger } = renderTabs("pills", " Underline ");
  expect(trigger?.className).toContain("after:bg-transparent");
  const known = renderTabs("underline");
  expect(known.list?.className).toContain("border-b");
  expect(known.trigger?.className).toContain("after:bg-transparent");
});
