import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read a padded Explore org name, ticker and avatar as the values they name", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: " Org ", ticker: " ORG ", avatarUrl: " https://example.com/o.png " }] } });
  expect(data.organizations[0]?.name).toBe("Org");
  expect(data.organizations[0]?.ticker).toBe("ORG");
  expect(data.organizations[0]?.avatarUrl).toBe("https://example.com/o.png");
});
