// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderPanel(page: number, totalPages: number) {
  harness.render(
    <LeaderboardPanel
      rows={[]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="ALL"
      onTimeframeChange={() => {}}
      page={page}
      totalPages={totalPages}
      onPageChange={() => {}}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("starts at the first page for a NaN page", () => {
  const text = renderPanel(Number.NaN, 5);
  expect(text).toContain("Page 1 of 5");
  expect(text).not.toContain("NaN");
});

it("truncates a fractional page and total to whole pages", () => {
  expect(renderPanel(1.5, 5)).toContain("Page 1 of 5");
  expect(renderPanel(2, 2.5)).toContain("Page 2 of 2");
});

it("hides pagination for a NaN total", () => {
  const text = renderPanel(2, Number.NaN);
  expect(text).not.toContain("Page");
  expect(text).not.toContain("NaN");
});

it("keeps a valid page and clamps past the end", () => {
  expect(renderPanel(2, 5)).toContain("Page 2 of 5");
  expect(renderPanel(99, 5)).toContain("Page 5 of 5");
  expect(renderPanel(-2, 5)).toContain("Page 1 of 5");
});
