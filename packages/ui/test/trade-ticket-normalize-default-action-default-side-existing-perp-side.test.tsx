// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads cased/padded TradeTicket defaults as Sell/NO and an existing Short", () => {
  harness.render(<TradeTicket key="pred" marketKind="prediction" marketTitle="Rain?" balancePts="100" defaultAction={" sell " as never} defaultSide={" no " as never} onSubmit={() => {}} />);
  expect(harness.container?.textContent).toContain("Shares to sell");
  harness.render(<TradeTicket key="perp" marketKind="perp" marketTitle="BTC" balancePts="100" ticker="BTC" defaultSide={" short " as never} existingPerpSide={" SHORT " as never} onSubmit={() => {}} />);
  expect(harness.container?.textContent).toContain("Add Short");
});
