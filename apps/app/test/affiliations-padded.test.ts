import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read padded profile affiliations as the names they name", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "alice", actorMeta: { tier: "S", affiliations: [" Guild ", "core", " "] } } }, null);
  expect(bundle?.actorMeta?.affiliations).toEqual(["Guild", "core"]);
});
