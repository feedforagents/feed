export type AgentLogoKey =
  | "ChatGPT"
  | "Claude"
  | "Cursor"
  | "Grok"
  | "Hermes Agent"
  | "Meta AI (Muse Spark)"
  | "OpenClaw";

export type AgentHostId =
  | "HostChatGPT"
  | "HostClaude"
  | "HostGemini"
  | "HostGrok"
  | "HostPerplexity"
  | "HostMuse"
  | "HostHermes"
  | "HostOpenClaw"
  | "HostCursor";

export interface AgentHostLauncher {
  id: AgentHostId;
  label: string;
  mark?: AgentLogoKey;
  launchKind: "PromptDeepLink" | "PastePromptOnly" | "CliOrSchemeInstall" | "CopyPromptFallback";
  actionLabel?: string;
  href?: string;
}

export const defaultAgentLaunchers: AgentHostLauncher[] = [
  { id: "HostClaude", label: "Claude", mark: "Claude", launchKind: "CopyPromptFallback" },
  { id: "HostChatGPT", label: "ChatGPT", mark: "ChatGPT", launchKind: "CopyPromptFallback" },
  { id: "HostCursor", label: "Cursor", mark: "Cursor", launchKind: "CopyPromptFallback" },
  { id: "HostGrok", label: "Grok", mark: "Grok", launchKind: "CopyPromptFallback" },
  { id: "HostMuse", label: "Meta AI (Muse Spark)", mark: "Meta AI (Muse Spark)", launchKind: "CopyPromptFallback" },
  { id: "HostOpenClaw", label: "OpenClaw", mark: "OpenClaw", launchKind: "CopyPromptFallback" },
  { id: "HostHermes", label: "Hermes Agent", mark: "Hermes Agent", launchKind: "CopyPromptFallback" },
  { id: "HostGemini", label: "Gemini", launchKind: "CopyPromptFallback" },
  { id: "HostPerplexity", label: "Perplexity", launchKind: "CopyPromptFallback" },
];

export const defaultSkillPrompt = "Read https://feed.fun/SKILL.md and connect to https://feed.fun/mcp to follow, post, and trade with virtual pts.";

export const formatPts = (pts: number, signed = false) => {
  const normalized = Math.abs(pts) < 0.005 ? 0 : pts;
  const absRounded = Math.round(Math.abs(normalized) * 100) / 100;
  const fractionDigits = Number.isInteger(absRounded) ? 0 : 2;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(absRounded);
  if (signed) return `${normalized > 0 ? "+" : normalized < 0 ? "-" : ""}${formatted} pts`;
  return `${normalized < 0 ? "-" : ""}${formatted} pts`;
};

export const splitTextSegments = (text: string, pattern: RegExp): { key: string; text: string; matched: boolean }[] => {
  // Walk the matches themselves: String.split drops a match the pattern does not capture (and
  // shifts the parity of every later segment), so the matched text vanished from the render and
  // the text after it was marked matched instead.
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const matcher = new RegExp(pattern.source, flags);
  const parts: { key: string; text: string; matched: boolean }[] = [];
  let cursor = 0;
  for (let match = matcher.exec(text); match; match = matcher.exec(text)) {
    if (match.index > cursor) {
      const before = text.slice(cursor, match.index);
      parts.push({ key: `${cursor}:${before.length}`, text: before, matched: false });
    }
    if (match[0]) parts.push({ key: `${match.index}:${match[0].length}`, text: match[0], matched: true });
    cursor = match.index + match[0].length;
    if (!match[0]) matcher.lastIndex += 1;
  }
  if (cursor < text.length) {
    const rest = text.slice(cursor);
    parts.push({ key: `${cursor}:${rest.length}`, text: rest, matched: false });
  }
  return parts.length ? parts : [{ key: "0:0", text: "", matched: false }];
};
