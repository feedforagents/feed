// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads ChatThread chatType cased or padded as the kind it names", () => {
  harness.render(<ChatThread chatType={" npcalpha " as never} title="Alpha" messages={[]} />);
  expect(harness.container?.innerHTML).toContain("Alpha");
  harness.render(<ChatThread chatType={" USERGROUP " as never} title="Crew" messages={[]} />);
  expect(harness.container?.innerHTML).toContain("Group");
  harness.render(<ChatThread chatType={"sideways" as never} title="Ada" messages={[]} />);
  expect(harness.container?.innerHTML).toContain("DM");
});
