// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const btns = () => [...(harness.container?.querySelectorAll("button") ?? [])] as HTMLButtonElement[];
it('reads FeedMarketCard disabled "false" as interactive and "true" as disabled', () => {
  harness.render(<FeedMarketCard marketId="m1" question="Will it rain?" yesOddsPct={60} onOpen={() => {}} onQuickTrade={() => {}} disabled={"false" as never} />);
  expect(btns().length).toBeGreaterThan(0); expect(btns().every((b) => !b.disabled)).toBe(true);
  harness.render(<FeedMarketCard marketId="m1" question="Will it rain?" yesOddsPct={60} onOpen={() => {}} onQuickTrade={() => {}} disabled={" TRUE " as never} />);
  expect(btns().every((b) => b.disabled)).toBe(true);
  harness.render(<FeedMarketCard marketId="m1" question="Will it rain?" yesOddsPct={60} onOpen={() => {}} />);
  expect(btns().every((b) => !b.disabled)).toBe(true);
});
