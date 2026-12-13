// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ArticleCard, type ArticleItem } from "../src/components/ArticleCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const base: ArticleItem = {
  id: "a1",
  title: "Headline",
  summary: "Summary",
  source: "Feed Desk",
  timestamp: "1h",
};

it("treats blank category, ticker, and cover image as absent", () => {
  harness.render(<ArticleCard article={{ ...base, category: "   ", ticker: " ", coverImageUrl: "  ", orgAvatarUrl: " " }} />);
  expect(harness.container?.querySelectorAll("span.rounded-full")).toHaveLength(0);
  expect(harness.container?.querySelector('img[class*="aspect-video"]')).toBeNull();
  expect(harness.container?.textContent).not.toContain("$");
});

it("keeps real category, ticker, and cover image exactly as given", () => {
  harness.render(
    <ArticleCard article={{ ...base, category: "Markets", ticker: "FEED", coverImageUrl: "https://example.com/cover.jpg" }} />,
  );
  const badges = harness.container?.querySelectorAll("span.rounded-full");
  expect(badges).toHaveLength(2);
  expect(badges?.[0]?.textContent).toBe("Markets");
  expect(badges?.[1]?.textContent).toBe("$FEED");
  expect(harness.container?.querySelector('img[class*="aspect-video"]')?.getAttribute("src")).toBe("https://example.com/cover.jpg");
});
