import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile handle and org ticker as the bare values", () => {
  const bundle = decodeProfileBundle(
    { profile: { id: "acct1", handle: " farhan ", orgMeta: { ticker: " ACME " } } },
    null,
  );
  expect(bundle?.summary.handle).toBe("farhan");
  expect(bundle?.orgMeta?.ticker).toBe("ACME");
});
