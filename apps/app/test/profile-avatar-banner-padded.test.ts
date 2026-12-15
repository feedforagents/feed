import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile avatar and banner URL as the bare URLs", () => {
  const bundle = decodeProfileBundle(
    {
      profile: {
        id: "acct1",
        handle: "farhan",
        avatarUrl: " https://example.com/a.jpg ",
        bannerUrl: " https://example.com/b.jpg ",
      },
    },
    null,
  );
  expect(bundle?.summary.avatarUrl).toBe("https://example.com/a.jpg");
  expect(bundle?.summary.bannerUrl).toBe("https://example.com/b.jpg");
});
