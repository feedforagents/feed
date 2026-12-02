import {
  PerpOrderPanel,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { makePerpPosition, samaltPerpMarket } from "./dom-helpers.ts";
import type { reactRootHarness } from "./react-root.ts";

type Harness = ReturnType<typeof reactRootHarness>;

export function renderPerpOpenPanel(
  harness: Harness,
  balancePts: number | null,
  submitted: PerpOpenOrderInput[],
  market: TerminalPerpMarket = samaltPerpMarket,
): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={balancePts}
      onOpenPerp={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

export function renderPerpRebalancePanel(
  harness: Harness,
  balancePts: number | null,
  submitted: PerpRebalanceOrderInput[],
  closed: string[] = [],
  market: TerminalPerpMarket = samaltPerpMarket,
): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={balancePts}
      existingPosition={makePerpPosition()}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => submitted.push(order)}
      onClosePerp={(positionId) => closed.push(positionId)}
    />,
  );
}
