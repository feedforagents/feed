// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const submitBtn = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent?.includes("Buy YES")) as HTMLButtonElement | undefined;
const base = { marketKind: "prediction" as const, marketTitle: "Rain?", balancePts: "100", onSubmit: () => {} };
it('reads TradeTicket disabled/loading "false" as submittable and "true" as blocked', () => {
  harness.render(<TradeTicket {...base} disabled={"false" as never} loading={"false" as never} />);
  expect(submitBtn()?.disabled).toBe(false);
  harness.render(<TradeTicket {...base} disabled={" TRUE " as never} />);
  expect(submitBtn()?.disabled).toBe(true);
  harness.render(<TradeTicket {...base} loading={" TRUE " as never} />);
  expect(submitBtn()?.disabled).toBe(true);
  harness.render(<TradeTicket {...base} />);
  expect(submitBtn()?.disabled).toBe(false);
});
