// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { expect, it } from "vitest";
import { decodeFollowList, decodeProfileBundle } from "../src/web/types.ts";

it("reads profile and follow-list kind with trailing punctuation as the bare kind", () => {
  for (const suffix of ["!", "_"]) {
    const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "hana", kind: `user${suffix}` } }, null);
    expect(bundle?.kind).toBe("user");
    const follows = decodeFollowList([{ handle: "hana", kind: `npc${suffix}` }]);
    expect(follows[0]?.kind).toBe("npc");
    const fallback = decodeProfileBundle({ profile: { id: "u1", handle: "hana", kind: "user2" } }, null);
    expect(fallback?.kind).toBe("user2");
  }
});

it("keeps a trailing-uppercase kind distinct and reads NPC! as npc", () => {
  expect(decodeProfileBundle({ profile: { id: "u1", handle: "hana", kind: "userA" } }, null)?.kind).toBe("usera");
  expect(decodeFollowList([{ handle: "hana", kind: "NPC!" }])[0]?.kind).toBe("npc");
});
