// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { setStoreState } from "../src/web/store-core.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

export function seedPredictionTrade(): void {
  setStoreState({
    viewer: aliceViewer,
    positions: [],
    predictions: [],
    perps: [],
    tradeLoading: false,
    tradeError: null,
    marketsLoading: false,
    statusMessage: null,
    errorMessage: null,
    toasts: [],
    walletView: false,
    route: "Markets",
    selectedMarketKind: "prediction",
    selectedMarketId: "pred-a",
  });
}
