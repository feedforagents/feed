// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ArticleCard, type ArticleItem } from "../src/components/ArticleCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const article = (ticker: string): ArticleItem => ({
  id: "art-1",
  title: "A headline",
  summary: "A summary",
  source: "Feed Wire",
  timestamp: "12m ago",
  ticker,
});

it("reads a cashtag-spelled article ticker as the bare ticker it names", () => {
  harness.render(<ArticleCard article={article("$SAMALT")} />);

  expect(harness.container?.textContent).toContain("$SAMALT");
  expect(harness.container?.textContent).not.toContain("$$SAMALT");
});

it("shows no ticker badge for a ticker that is only a dollar sign", () => {
  harness.render(<ArticleCard article={article(" $ ")} />);

  expect(harness.container?.textContent).not.toContain("$");
});
