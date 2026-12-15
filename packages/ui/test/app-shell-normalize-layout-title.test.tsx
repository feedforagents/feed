// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderShell(layout: unknown, headerTitle: unknown) {
  harness.render(
    <AppShell route="Home" mode="SocialMode" signedIn layout={layout as never} headerTitle={headerTitle as never}>
      <p>Feed</p>
    </AppShell>,
  );
  return {
    title: harness.container?.querySelector("h1")?.textContent,
    column: harness.container?.querySelector("main")?.parentElement?.className ?? "",
  };
}
it("normalizes a miscased or padded AppShell layout", () => {
  expect(renderShell(" WIDE ", undefined).column).not.toContain("max-w-[600px]");
});
it("falls back to the social column and route title for unknown or blank values", () => {
  const bogus = renderShell("bogus", "   ");
  expect(bogus.column).toContain("max-w-[600px]");
  expect(bogus.title).toBe("Home");
});
it("keeps a valid layout and header title", () => {
  const wide = renderShell("wide", "Markets");
  expect(wide.column).not.toContain("max-w-[600px]");
  expect(wide.title).toBe("Markets");
});
