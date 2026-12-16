import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads an article org avatar sent as author_org_avatar_url", () => {
  const data = decodeArticle({ id: "a-1", author_org_avatar_url: "https://x/o.png" });
  expect(data?.orgAvatarUrl).toBe("https://x/o.png");
});
