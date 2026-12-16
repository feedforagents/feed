import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore org type sent as org_type", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o-1", org_type: "fund" }] } });
  expect(data.organizations[0]?.orgType).toBe("fund");
});
