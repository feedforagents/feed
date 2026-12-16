// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads TaggedText showCashtags "false" as plain and "true" as interactive', () => {
  harness.render(<TaggedText text="hi $BTC" showCashtags={"false" as never} onCashtagClick={() => {}} />);
  expect(harness.container?.innerHTML).not.toContain("<button");
  harness.render(<TaggedText text="hi $BTC" showCashtags={" TRUE " as never} onCashtagClick={() => {}} />);
  expect(harness.container?.innerHTML).toContain("<button");
});
