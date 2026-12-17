// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads TradeTicket marketKind cased or padded as the kind it names", () => {
  harness.render(<TradeTicket marketKind={" PERP " as never} marketTitle="Bitcoin" balancePts="100" ticker="BTC" onSubmit={() => {}} />);
  expect(harness.container?.innerHTML).toContain("$BTC Perp");
  expect(harness.container?.innerHTML).toContain("Margin (pts)");
  harness.render(<TradeTicket marketKind={" Prediction " as never} marketTitle="Will it rain?" balancePts="100" onSubmit={() => {}} />);
  expect(harness.container?.innerHTML).toContain("Amount (pts)");
});
