// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads AppShell unread counts as whole badge counts", () => {
  harness.render(
    <AppShell route="Home" mode="GameMode" signedIn unreadNotifications={2.7} unreadChats={Number.NaN}>
      <p>Feed body</p>
    </AppShell>,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain(">2<");
  expect(html).not.toContain("2.7");
  expect(html).not.toContain("NaN");
});
