import { expect, it } from "vitest";
import type { Found } from "../analyze.ts";
import { plan } from "../variants.ts";

const meter = (meta: Partial<NonNullable<Found["meta"]>>): Found => ({
  name: "Meter",
  file: "src/Meter.tsx",
  line: 1,
  description: "",
  package: "@fixture/kit",
  props: [{ name: "value", kind: "number", required: false }],
  meta: {
    file: "src/Meter.meta.ts",
    args: {},
    examples: {},
    states: {},
    bounds: {},
    open: false,
    decorator: false,
    play: [],
    extra: [],
    ...meta,
  },
  design: [],
  inherited: [],
});

it("says when a metadata story's name is already another story's, instead of dropping it silently", () => {
  const colliding = plan(meter({ examples: { "Half full": { value: 50 }, "half-full": { value: 25 } } }), 12);
  expect(colliding.stories.map((s) => s.export)).toEqual(["Default", "HalfFull"]);
  expect(colliding.diagnostics).toEqual([
    'Meter: "half-full" is no story of it: HalfFull is already the story "Half full"; rename one of them in Meter.meta.ts',
  ]);

  const namedDefault = plan(meter({ examples: { default: { value: 1 } } }), 12);
  expect(namedDefault.diagnostics).toEqual([
    'Meter: "default" is no story of it: Default is already the story "Default"; rename one of them in Meter.meta.ts',
  ]);

  const state = plan(meter({ examples: { Failed: { value: 1 } }, states: { failed: { value: 0 } } }), 12);
  expect(state.diagnostics).toEqual([
    'Meter: "failed" is no story of it: Failed is already the story "Failed"; rename one of them in Meter.meta.ts',
  ]);

  const distinct = plan(meter({ examples: { "Half full": { value: 50 }, "Nearly full": { value: 90 } } }), 12);
  expect(distinct.diagnostics).toEqual([]);
  expect(distinct.stories.map((s) => s.export)).toEqual(["Default", "HalfFull", "NearlyFull"]);
});
