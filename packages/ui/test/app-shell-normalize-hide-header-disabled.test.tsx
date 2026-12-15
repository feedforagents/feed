// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads hideDesktopHeader/disabled "false" as off and "true" as on', () => {
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn hideDesktopHeader={"false" as never} disabled={"false" as never}><p>Body</p></AppShell>);
  expect(harness.container?.querySelector("header")?.className).not.toContain("md:hidden");
  expect([...(harness.container?.querySelectorAll("button") ?? [])].every((b) => !(b as HTMLButtonElement).disabled)).toBe(true);
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn hideDesktopHeader={" TRUE " as never} disabled={" TRUE " as never}><p>Body</p></AppShell>);
  expect(harness.container?.querySelector("header")?.className).toContain("md:hidden");
  expect([...(harness.container?.querySelectorAll("button") ?? [])].some((b) => (b as HTMLButtonElement).disabled)).toBe(true);
  harness.render(<AppShell route="Home" mode="SocialMode" signedIn hideDesktopHeader disabled><p>Body</p></AppShell>);
  expect(harness.container?.querySelector("header")?.className).toContain("md:hidden");
});
