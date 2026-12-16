// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { RightRail } from "../src/web/RightRail.tsx";
import { setStoreState } from "../src/web/store-core.ts";
import { decodePredictionMarket } from "../src/web/types.ts";

const environment = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
environment.IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement | null = null;

afterEach(() => { container?.remove(); container = null; });

it("a prediction market the server calls Trading is listed under Active Markets", () => {
  const trading = decodePredictionMarket({ id: "m1", status: "Trading", question: "Will it rain?", yesPriceBps: 6000 });
  const resolved = decodePredictionMarket({ id: "m2", status: "resolved", question: "Did it snow?", yesPriceBps: 9000 });
  expect(trading?.card.phase).toBe("Trading");
  setStoreState({ predictions: [trading, resolved].filter((m) => m !== null), perps: [], feedPosts: [], viewer: null });
  container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(<RightRail mode="GameMode" />));
  expect(container.textContent).toContain("Active Markets");
  expect(container.textContent).toContain("Will it rain?");
  expect(container.textContent).not.toContain("Did it snow?");
  act(() => root.unmount());
});
