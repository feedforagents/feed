// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const trending = [{ id: "t1", title: "Quiet topic", financial: "false" as never }, { id: "t2", title: "Market mover", financial: true }];
it('reads signedIn/financial "false" as off and "true" as on', () => {
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn={"false" as never} trendingItems={trending}><p>Body</p></AppShell>);
  expect(harness.container?.textContent).toContain("Sign in");
  expect(harness.container?.textContent).not.toContain("Chats");
  expect(harness.container?.textContent).toContain("Quiet topic");
  expect(harness.container?.textContent).not.toContain("Market mover");
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn={" TRUE " as never} trendingItems={trending}><p>Body</p></AppShell>);
  expect(harness.container?.textContent).toContain("Chats");
  expect(harness.container?.textContent).not.toContain("Sign in");
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn><p>Body</p></AppShell>);
  expect(harness.container?.textContent).toContain("Chats");
});
