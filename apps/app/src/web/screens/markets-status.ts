import type { PredictionMarketRow } from "@repo/ui";

export function toPredictionStatus(raw: string): PredictionMarketRow["status"] {
  const lower = raw.toLowerCase().replaceAll("_", "");
  if (lower === "resolved") return "resolved";
  if (lower === "cancelled") return "cancelled";
  if (lower === "expired" || lower === "awaitingproof" || lower === "manualhold" || lower === "manualreviewhold") return "expired";
  return "active";
}
