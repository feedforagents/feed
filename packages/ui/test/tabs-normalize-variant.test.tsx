// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tabs, TabsList, TabsTrigger } from "../src/components/Tabs.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes Tabs variant and falls back to pills", () => {
  harness.render(
    <Tabs defaultValue="a">
      <TabsList variant={" UNDERLINE " as never} aria-label="Views">
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  expect(harness.container?.querySelector('[role="tablist"]')?.className).toContain("border-b");
  harness.render(
    <Tabs defaultValue="a">
      <TabsList variant={"bogus" as never} aria-label="Views">
        <TabsTrigger value="a" variant={"bogus" as never}>A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  expect(harness.container?.querySelector('[role="tablist"]')?.className).toContain("bg-muted");
  expect(harness.container?.querySelector('[role="tab"]')?.className).toContain("rounded-sm");
});
it("keeps a valid Tabs variant", () => {
  harness.render(
    <Tabs defaultValue="a">
      <TabsList variant="underline" aria-label="Views">
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  expect(harness.container?.querySelector('[role="tablist"]')?.className).toContain("border-b");
});
