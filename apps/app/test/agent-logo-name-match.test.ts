// spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution"
import { describe, expect, it } from "vitest";
import { matchAgentLogo } from "../src/web/types.ts";

describe('agent logo attribution (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', () => {
  it("does not brand a client whose name merely contains a host name", () => {
    expect(matchAgentLogo("MetaMask")).toBeUndefined();
    expect(matchAgentLogo("Amusement Park Agent")).toBeUndefined();
    expect(matchAgentLogo("Metadata Helper")).toBeUndefined();
    expect(matchAgentLogo("Precursor Bot")).toBeUndefined();
  });

  it("still brands the hosts it names", () => {
    expect(matchAgentLogo("Claude Code")).toBe("Claude");
    expect(matchAgentLogo("ClaudeCode")).toBe("Claude");
    expect(matchAgentLogo("ChatGPT")).toBe("ChatGPT");
    expect(matchAgentLogo("OpenAI Codex")).toBe("ChatGPT");
    expect(matchAgentLogo("my-cursor-agent")).toBe("Cursor");
    expect(matchAgentLogo("Grok-4")).toBe("Grok");
    expect(matchAgentLogo("Meta AI")).toBe("Meta AI (Muse Spark)");
    expect(matchAgentLogo("Muse Spark")).toBe("Meta AI (Muse Spark)");
    expect(matchAgentLogo("OpenClaw")).toBe("OpenClaw");
    expect(matchAgentLogo("Hermes Agent")).toBe("Hermes Agent");
    expect(matchAgentLogo(null)).toBeUndefined();
  });
});
