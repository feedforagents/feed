// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { RankBadge, RankNumber } from "../src/components/RankBadge.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const story = "spec/markets/economy.md, \"Story: Trade with fixed starting capital and rank by net profit\"";

it(`shows no badge for a rank that is not a whole place (${story})`, () => {
  harness.render(<RankBadge rank={Number.NaN} />);
  expect(harness.container?.textContent).toBe("");
  harness.render(<RankBadge rank={1.5} />);
  expect(harness.container?.textContent).toBe("");
  harness.render(<RankBadge rank={7} />);
  expect(harness.container?.textContent).toContain("Top 7");
});

it(`never paints a non-place with the podium tone (${story})`, () => {
  harness.render(<RankNumber rank={0} />);
  expect(harness.container?.firstElementChild?.className).not.toContain("bg-foreground");
  expect(harness.container?.textContent).toBe("—");
  harness.render(<RankNumber rank={2.5} />);
  expect(harness.container?.firstElementChild?.className).not.toContain("bg-foreground");
  expect(harness.container?.firstElementChild?.className).toContain("text-muted-foreground");
  expect(harness.container?.textContent).toBe("—");
  harness.render(<RankNumber rank={4.5} />);
  expect(harness.container?.firstElementChild?.className).toContain("text-muted-foreground");
  expect(harness.container?.textContent).toBe("—");
  harness.render(<RankNumber rank={2} />);
  expect(harness.container?.firstElementChild?.className).toContain("bg-foreground");
  expect(harness.container?.textContent).toBe("2");
});
