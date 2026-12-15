import { expect, it } from "vitest";
import { decodeFollowList, decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile and follow-list kind as the kind it names", () => {
  expect(decodeProfileBundle({ profile: { id: "a1", handle: "alice", kind: " npc " } }, null)?.kind).toBe("npc");
  expect(decodeFollowList([{ handle: "bob", kind: " npc " }])[0]?.kind).toBe("npc");
});
