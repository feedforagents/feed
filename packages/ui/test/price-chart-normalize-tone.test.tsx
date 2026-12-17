// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const points = [{ label: "a", value: 2 }, { label: "b", value: 1 }];
it('reads PriceChart tone cased or padded as the tone it names', () => {
  harness.render(<PriceChart points={points} tone={" OK " as never} />);
  expect(harness.container?.innerHTML).toContain("text-ok");
  harness.render(<PriceChart points={points} tone={"sideways" as never} />);
  expect(harness.container?.innerHTML).toContain("text-destructive");
});
