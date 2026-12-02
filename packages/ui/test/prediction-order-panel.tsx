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

export const predictionPanelMarket = market;

export interface PredictionPanelProps {
  market?: TerminalPredictionMarket;
  balancePts?: number | null;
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
        market={{
          ...(props.market ?? market),
          status: props.marketStatus ?? (props.market ?? market).status,
          resolvedOutcome: props.resolvedOutcome ?? (props.market ?? market).resolvedOutcome ?? null,
        }}
        balancePts={props.balancePts === undefined ? 100 : props.balancePts}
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
