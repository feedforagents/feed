// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(maxLeverage: number, defaultLeverage: number) {
  harness.render(
    <TradeTicket
      marketKind="perp"
      marketTitle="SAMALT perp"
      balancePts="1,000"
      ticker="SAMALT"
      maxLeverage={maxLeverage}
      defaultLeverage={defaultLeverage}
      onSubmit={() => {}}
    />,
  );
  const slider = harness.container?.querySelector<HTMLInputElement>('input[type="range"]');
  return {
    text: harness.container?.textContent ?? "",
    max: slider?.getAttribute("max"),
    value: slider?.value,
  };
}

it("falls back to the default max leverage for a NaN maxLeverage", () => {
  const { text, max, value } = renderTicket(Number.NaN, 5);
  expect(max).toBe("20");
  expect(value).toBe("5");
  expect(text).toContain("20x");
  expect(text).not.toContain("NaN");
});

it("falls back to the default leverage for a NaN defaultLeverage", () => {
  const { text, max, value } = renderTicket(10, Number.NaN);
  expect(max).toBe("10");
  expect(value).toBe("5");
  expect(text).not.toContain("NaN");
});

it("still clamps finite leverage props unchanged", () => {
  const { max, value } = renderTicket(10, 3);
  expect(max).toBe("10");
  expect(value).toBe("3");
});
