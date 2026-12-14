// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(props: { ticker?: string; markPricePts?: string; indexPricePts?: string; error?: string }) {
  harness.render(
    <TradeTicket
      marketKind="perp"
      marketTitle="SAMALT perp"
      balancePts="1,000"
      onSubmit={() => {}}
      {...props}
    />,
  );
  return {
    text: harness.container?.textContent ?? "",
    alert: harness.container?.querySelector('[role="alert"]')?.textContent ?? null,
  };
}

it("treats blank ticker, mark/index prices, and error as absent", () => {
  const { text, alert } = renderTicket({ ticker: "  ", markPricePts: " ", indexPricePts: "", error: "  " });
  expect(text).toContain("Trade Market");
  expect(text).not.toContain("Mark / Index");
  expect(alert).toBeNull();
});

it("trims ticker, mark/index prices, and error", () => {
  const { text, alert } = renderTicket({
    ticker: " SAMALT ",
    markPricePts: " 1.20 ",
    indexPricePts: " 1.19 ",
    error: " nope ",
  });
  expect(text).toContain("$SAMALT Perp");
  expect(text).toContain("1.20 / 1.19");
  expect(alert).toBe("nope");
});
