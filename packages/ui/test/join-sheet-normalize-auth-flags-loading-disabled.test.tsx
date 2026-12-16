// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const tab = (label: string) => [...document.body.querySelectorAll("button")].find((b) => b.textContent === label) as HTMLButtonElement | undefined;
it('reads JoinSheet auth flags and loading/disabled "false" as off and "true" as on', () => {
  harness.render(<JoinSheet open emailAuthEnabled={"false" as never} devEmailLinkEnabled={"false" as never} devSmsCodeEnabled={"false" as never} loading={"false" as never} disabled={"false" as never} />);
  expect(tab("Email")).toBeUndefined();
  expect(tab("Phone")?.disabled).toBe(false);
  harness.render(<JoinSheet open emailAuthEnabled={" TRUE " as never} loading={" TRUE " as never} />);
  expect(tab("Email")).toBeDefined();
  expect(tab("Phone")?.disabled).toBe(true);
  harness.render(<JoinSheet open />);
  expect(tab("Email")).toBeDefined();
  expect(tab("Phone")?.disabled).toBe(false);
});
