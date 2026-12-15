// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const view = (disabled: unknown, loading: unknown) => (
  <ChatThread chatType="Direct" title="Peer" messages={[]} onSendMessage={() => {}} disabled={disabled as never} loading={loading as never} />
);
const composer = () => harness.container?.querySelector("textarea") as HTMLTextAreaElement | null;
it('reads ChatThread disabled/loading "false" as unblocked and "true" as blocked', () => {
  harness.render(view("false", "false"));
  expect(composer()?.disabled).toBe(false);
  harness.render(view(" TRUE ", undefined));
  expect(composer()?.disabled).toBe(true);
  harness.render(view(undefined, " TRUE "));
  expect(composer()?.disabled).toBe(true);
  harness.render(view(undefined, undefined));
  expect(composer()?.disabled).toBe(false);
});
