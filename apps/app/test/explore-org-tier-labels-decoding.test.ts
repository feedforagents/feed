// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads explore organization type and actor tier with trailing punctuation as the bare values", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Acme", orgType: "company!" }], actors: [{ username: "hana", tier: "S!" }] } });
  expect(data.organizations[0]?.orgType).toBe("company");
  expect(data.actors[0]?.tier).toBe("S");
  const fallback = decodeExplore({ search: { organizations: [{ id: "o1", name: "Acme", orgType: "company2" }] } });
  expect(fallback.organizations[0]?.orgType).toBe("company2");
});

it("reads explore organization type and actor tier with trailing punctuation as the bare values (trailing underscore)", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Acme", orgType: "company_" }], actors: [{ username: "hana", tier: "S_" }] } });
  expect(data.organizations[0]?.orgType).toBe("company");
  expect(data.actors[0]?.tier).toBe("S");
  const fallback = decodeExplore({ search: { organizations: [{ id: "o1", name: "Acme", orgType: "company2" }] } });
  expect(fallback.organizations[0]?.orgType).toBe("company2");
});

it("falls back to defaults for punctuation-only tier and orgType", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Acme", orgType: "!!!" }], actors: [{ username: "hana", tier: "!!!" }] } });
  expect(data.organizations[0]?.orgType).toBe("org");
  expect(data.actors[0]?.tier).toBe("NPC");
});
