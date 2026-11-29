import {
  PredictionOrderPanel,
  type PredictionOrderInput,
  type TerminalPredictionMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, clickButton, setAmount } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const market: TerminalPredictionMarket = {
  id: "pred-rain",
  question: "Will it rain tomorrow?",
  yesOddsPct: 50,
  yesShares: 5000,
  noShares: 5000,
  liquidityPts: 10000,
  endsAtLabel: "2d 4h",
  feeBps: 10,
  maxOddsMoveBps: 2000,
  status: "active",
  probabilityHistory: [],
};

export interface PredictionPanelProps {
  balancePts?: number;
  yesPositionShares?: number;
  noPositionShares?: number;
  marketStatus?: TerminalPredictionMarket["status"];
  resolvedOutcome?: TerminalPredictionMarket["resolvedOutcome"];
}

export function predictionPanelHarness() {
  const harness = reactRootHarness();
  const container = () => harness.container;

  function renderPanel(props: PredictionPanelProps, submitted: PredictionOrderInput[]): void {
    harness.render(
      <PredictionOrderPanel
        market={{ ...market, status: props.marketStatus ?? market.status, resolvedOutcome: props.resolvedOutcome ?? null }}
        balancePts={props.balancePts ?? 100}
        yesPositionShares={props.yesPositionShares}
        noPositionShares={props.noPositionShares}
        onSubmitOrder={(order) => {
          submitted.push(order);
        }}
      />,
    );
  }

  return {
    container,
    renderPanel,
    setAmount: (value: string) => setAmount(harness, value),
    buttonByText,
    clickButton,
  };
}
