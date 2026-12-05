import type { PredictionMarketRow } from "@repo/ui";

export function toPredictionStatus(
  raw: string,
  expiresAtMs = 0,
  nowMs = Date.now(),
): PredictionMarketRow["status"] {
  const lower = raw.toLowerCase();
  if (lower === "resolved") return "resolved";
  if (lower === "cancelled") return "cancelled";
  if (lower === "expired" || lower === "awaiting_proof" || lower === "manual_hold") return "expired";
  if (expiresAtMs > 0 && expiresAtMs <= nowMs) return "expired";
  return "active";
}
