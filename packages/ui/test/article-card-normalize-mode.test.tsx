// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ArticleCard } from "../src/components/ArticleCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const article = { id: "a1", title: "Headline", summary: "Summary", source: "Desk", timestamp: "1h", ticker: "FEED" };
it('reads ArticleCard mode " GAMEMODE " as game and " socialmode " as social', () => {
  harness.render(<ArticleCard article={article} mode={" GAMEMODE " as never} />);
  expect(harness.container?.innerHTML).toContain("$FEED");
  harness.render(<ArticleCard article={article} mode={" socialmode " as never} />);
  expect(harness.container?.innerHTML).not.toContain("$FEED");
  harness.render(<ArticleCard article={article} mode={"sideways" as never} />);
  expect(harness.container?.innerHTML).toContain("$FEED");
});
