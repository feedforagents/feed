// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ArticleCard } from "../src/components/ArticleCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const article = { id: "a1", title: "Title", summary: "Summary", source: "Desk", timestamp: "1h" };
const btn = () => harness.container?.querySelector("button") as HTMLButtonElement | null;
it('reads ArticleCard disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<ArticleCard article={article} onSelect={() => {}} disabled={"false" as never} />);
  expect(btn()?.disabled).toBe(false);
  harness.render(<ArticleCard article={article} onSelect={() => {}} disabled={" TRUE " as never} />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<ArticleCard article={article} onSelect={() => {}} disabled />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<ArticleCard article={article} onSelect={() => {}} />);
  expect(btn()?.disabled).toBe(false);
});
