import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("reads an oauth prior grant client name sent as prior_grant_client_name", () => {
  const data = decodeOAuthConsent({ client_id: "c1", prior_grant_client_name: "Claude" });
  expect(data?.priorGrantClientName).toBe("Claude");
});
