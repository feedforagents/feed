import { describe, expect, test } from "vitest";
import { getToolDefinition, validateToolArguments } from "../src/tool-catalog.ts";

describe("MCP start_sign_in scopes validation", () => {
  test("rejects an explicitly empty scopes list instead of defaulting to all scopes", () => {
    const definition = getToolDefinition("start_sign_in");
    expect(definition).toBeDefined();
    if (!definition) return;
    const empty = validateToolArguments(definition, { scopes: [] });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.message).toContain("scopes");
    expect(definition.inputSchema.properties.scopes.minItems).toBe(1);
  });

  test("still accepts omitted scopes and a non-empty scope list", () => {
    const definition = getToolDefinition("start_sign_in");
    expect(definition).toBeDefined();
    if (!definition) return;
    expect(validateToolArguments(definition, {}).ok).toBe(true);
    expect(validateToolArguments(definition, { scopes: ["read"] }).ok).toBe(true);
    expect(
      validateToolArguments(definition, { scopes: ["read", "social:write", "messages", "trade"] }).ok
    ).toBe(true);
  });
});
