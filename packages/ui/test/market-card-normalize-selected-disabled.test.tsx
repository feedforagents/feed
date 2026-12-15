// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketCard } from "../src/components/MarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const market = { kind: "prediction" as const, id: "m1", question: "Q?", timeframe: "1d", phase: "Trading" as const, yesOddsPct: 50, liquidityPts: "100" };
const btn = () => harness.container?.querySelector("button") as HTMLButtonElement | null;
const highlighted = () => harness.container?.firstElementChild?.className.includes("border-feed-brand");
it('reads MarketCard selected/disabled "false" as off and "true" as on', () => {
  harness.render(<MarketCard market={market} onSelect={() => {}} selected={"false" as never} disabled={"false" as never} />);
  expect(highlighted()).toBe(false);
  expect(btn()?.disabled).toBe(false);
  harness.render(<MarketCard market={market} onSelect={() => {}} selected={" TRUE " as never} disabled={" TRUE " as never} />);
  expect(highlighted()).toBe(true);
  expect(btn()?.disabled).toBe(true);
  harness.render(<MarketCard market={market} onSelect={() => {}} selected disabled />);
  expect(highlighted()).toBe(true);
  expect(btn()?.disabled).toBe(true);
  harness.render(<MarketCard market={market} onSelect={() => {}} />);
  expect(highlighted()).toBe(false);
  expect(btn()?.disabled).toBe(false);
});
