import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("reads an oauth prior grant client sent as active_agent_client_name", () => {
  const data = decodeOAuthConsent({ clientId: "c1", active_agent_client_name: "Hermes" });
  expect(data?.priorGrantClientName).toBe("Hermes");
});
