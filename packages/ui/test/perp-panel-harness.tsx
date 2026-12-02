import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";

export const perpPanelMarket: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "Sam Altman",
  currentPrice: 90,
  indexPrice: 90,
  changePercent24h: -10,
  volume24h: 1000,
  openInterest: 5000,
  fundingRatePct: 0,
  maxLeverage: 20,
  feeBps: 10,
  priceHistory: [],
};

export const longPerpPosition: ExistingPerpPosition = {
  id: "pos-1",
  ticker: "SAMALT",
  side: "long",
  notionalPts: 100,
  marginPts: 20,
  leverage: 5,
  entryPrice: 100,
  markPrice: 90,
  liquidationPrice: 82.5,
  unrealizedPnlPts: -10,
  unrealizedPnlPct: -50,
};

export function createPerpPanelHarness(): {
  harness: ReturnType<typeof reactRootHarness>;
  renderPanel: (panelMarket?: TerminalPerpMarket, position?: ExistingPerpPosition, balancePts?: number | null) => void;
} {
  const harness = reactRootHarness();
  return {
    harness,
    renderPanel: (panelMarket = perpPanelMarket, position = longPerpPosition, balancePts = 100) => {
      harness.render(
        <PerpOrderPanel
          market={panelMarket}
          balancePts={balancePts}
          existingPosition={position}
          onOpenPerp={() => undefined}
          onRebalancePerp={() => undefined}
          onClosePerp={() => undefined}
        />,
      );
    },
  };
}
