import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore organization image sent as image_url", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o-1", image_url: "https://x/o.png" }] } });
  expect(data.organizations[0]?.avatarUrl).toBe("https://x/o.png");
});
