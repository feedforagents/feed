// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads profile organization type with trailing punctuation as the bare value", () => {
  const bundle = (orgType: string) => decodeProfileBundle({ profile: { id: "o1", handle: "acme", orgMeta: { orgType } } }, null);
  expect(bundle("company!")?.orgMeta?.orgType).toBe("company");
  expect(bundle("company_")?.orgMeta?.orgType).toBe("company");
  expect(bundle(" company!")?.orgMeta?.orgType).toBe("company");
  expect(bundle("company2")?.orgMeta?.orgType).toBe("company2");
  expect(bundle("café!")?.orgMeta?.orgType).toBe("café");
  expect(bundle("!!!")?.orgMeta?.orgType).toBe("organization");
});
