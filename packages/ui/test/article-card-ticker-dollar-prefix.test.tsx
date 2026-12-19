// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ArticleCard, type ArticleItem } from "../src/components/ArticleCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const base: ArticleItem = { id: "a1", title: "Headline", summary: "Summary", source: "Feed Desk", timestamp: "1h" };
it("shows one dollar sign when the ArticleCard ticker already carries one", () => {
  harness.render(<ArticleCard article={{ ...base, ticker: "$BTC" }} />);
  expect(harness.container?.textContent).toContain("$BTC");
  expect(harness.container?.textContent).not.toContain("$$BTC");
});
it("still prefixes a bare ticker and hides a lone dollar sign", () => {
  harness.render(<ArticleCard article={{ ...base, ticker: "ETH" }} />);
  expect(harness.container?.textContent).toContain("$ETH");
  harness.render(<ArticleCard article={{ ...base, ticker: "$" }} />);
  expect(harness.container?.textContent).not.toContain("$");
});
