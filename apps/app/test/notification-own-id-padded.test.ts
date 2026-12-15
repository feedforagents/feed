import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification id, ticker, and actor handle as the bare values", () => {
  const payload = decodeNotifications([{
    id: " n1 ",
    kind: "like",
    ticker: " ACME ",
    actorHandle: " farhan ",
  }]);
  expect(payload.items[0]?.item.id).toBe("n1");
  expect(payload.items[0]?.ticker).toBe("ACME");
  expect(payload.items[0]?.item.actorHandle).toBe("farhan");
});
