// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PositionRow } from "../src/components/PositionRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite PositionRow pnlPts as zero points", () => {
  harness.render(
    <PositionRow
      position={{
        id: "p1",
        kind: "prediction",
        marketLabel: "Will it rain?",
        side: "YES",
        quantityLabel: "10 shares",
        entryLabel: "50%",
        markLabel: "55%",
        pnlPts: Number.NaN,
      }}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).not.toContain("NaN");
});
