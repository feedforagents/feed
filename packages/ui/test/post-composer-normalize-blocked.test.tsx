// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostComposer } from "../src/components/PostComposer.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const area = () => harness.container?.querySelector("textarea") as HTMLTextAreaElement | null;
const submit = () => harness.container?.querySelector('button[type="submit"]') as HTMLButtonElement | null;
it('reads PostComposer disabled/loading "false" as unblocked and "true" as blocked', () => {
  harness.render(<PostComposer value="hi" onSubmit={() => {}} disabled={"false" as never} loading={"false" as never} />);
  expect(area()?.disabled).toBe(false);
  expect(submit()?.disabled).toBe(false);
  harness.render(<PostComposer value="hi" onSubmit={() => {}} disabled={" TRUE " as never} />);
  expect(area()?.disabled).toBe(true);
  expect(submit()?.disabled).toBe(true);
  harness.render(<PostComposer value="hi" onSubmit={() => {}} loading />);
  expect(area()?.disabled).toBe(true);
  harness.render(<PostComposer value="hi" onSubmit={() => {}} />);
  expect(area()?.disabled).toBe(false);
  expect(submit()?.disabled).toBe(false);
});
