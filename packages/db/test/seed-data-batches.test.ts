import { expect, test } from "vitest";
import { buildInsertBatches } from "../src/seed-data.ts";

test("buildInsertBatches terminates and keeps every row for a non-positive or NaN chunk size", () => {
  const rows = [[1], [2], [3]];
  for (const chunkSize of [0, -2, Number.NaN]) {
    const batches = buildInsertBatches("t", ["id"], rows, "", chunkSize);
    expect(batches.flatMap((batch) => batch.params)).toEqual([1, 2, 3]);
  }
});

test("buildInsertBatches floors a fractional chunk size instead of emitting empty batches", () => {
  const batches = buildInsertBatches("t", ["id"], [[1], [2]], "", 0.5);
  expect(batches.map((batch) => batch.params)).toEqual([[1], [2]]);
});
