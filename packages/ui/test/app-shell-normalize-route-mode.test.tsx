// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AppShell } from "../src/components/AppShell.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads AppShell route, activeRoute and mode cased or padded as the values they name", () => {
  harness.render(<AppShell route={" wallet " as never} activeRoute={" explore " as never} mode={" socialmode " as never} signedIn>{null}</AppShell>);
  expect(harness.container?.innerHTML).toContain("Wallet");
  expect(harness.container?.innerHTML).toContain('aria-current="page"');
  expect(harness.container?.innerHTML).not.toContain("Markets");
});
