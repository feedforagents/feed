// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CommandBlock } from "../src/components/CommandBlock.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads CommandBlock layout " INLINE " as inline and an unknown layout as block', () => {
  harness.render(<CommandBlock command="run it" layout={" INLINE " as never} />);
  expect(harness.container?.innerHTML).toContain("grid-cols-");
  expect(harness.container?.innerHTML).not.toContain("<pre");
  harness.render(<CommandBlock command="run it" layout={"sideways" as never} />);
  expect(harness.container?.innerHTML).toContain("<pre");
});
