import { type ComponentProps, useMemo, useState } from "react";
import { filterChartPointsByRange } from "../lib/chart.ts";
import { cn } from "../lib/cn.ts";
import { formatPts } from "../lib/hosts.ts";
import { Badge } from "./Badge.tsx";
import {
  LightweightChartBase,
  type LightweightChartSeriesSpec,
  type MarketTimeRange,
} from "./LightweightChartBase.tsx";

export interface PerpPricePoint {
  /** Timestamp in milliseconds (or Unix seconds). */
  time: number;
  /** Mark price in virtual points (`pts`). */
  price: number;
}

export type PerpPriceChartProps = Omit<ComponentProps<"div">, "children"> & {
  /** Perpetual ticker symbol such as `SAMALT`. */
  ticker: string;
  /** Historical price series points. */
  data: readonly PerpPricePoint[];
  /** Live current mark price. */
  currentPrice: number;
  /** Active time range filter. */
  timeRange: MarketTimeRange;
  /** Invoked when the user selects a timeframe pill. */
  onTimeRangeChange: (range: MarketTimeRange) => void;
  /** Displays the live price + delta header alongside timeframe controls. */
  showHeader?: boolean;
  /** Stretches the chart to fill its flex parent height. */
  fillHeight?: boolean;
  /** Fixed chart height in pixels when `fillHeight` is false. */
  height?: number;
  /** Shows loading state overlay while history loads. */
  loading?: boolean;
  /** Optional error state message. */
  error?: string;
  /** Formats price values on the header and axis. */
  formatPrice?: (price: number) => string;
};

/** Interactive perpetual mark-price area chart colored by period direction with a dashed live price line. */
export function PerpPriceChart({
  ticker,
  data,
  currentPrice,
  timeRange,
  onTimeRangeChange,
  showHeader = true,
  fillHeight = false,
  height = 340,
  loading = false,
  error,
  formatPrice = formatPts,
  className,
  ...props
}: PerpPriceChartProps) {
  const safeFormatPrice = (value: number): string => {
    const formatted = formatPrice(value);
    return typeof formatted === "string" ? formatted : formatPts(value);
  };
  const visible = useMemo(() => filterChartPointsByRange(data, timeRange), [data, timeRange]);

  // The series is sorted and de-duplicated by timestamp in LightweightChartBase,
  // so the delta baseline must be the earliest plotted point by time, not the
  // first array element, and must skip points the series drops.
  const baseline = visible.reduce<PerpPricePoint | undefined>((best, pt) => {
    if (!Number.isFinite(pt.time) || !Number.isFinite(pt.price)) return best;
    if (best === undefined) return pt;
    const ptMs = pt.time > 1e11 ? pt.time : pt.time * 1000;
    const bestMs = best.time > 1e11 ? best.time : best.time * 1000;
    return ptMs <= bestMs ? pt : best;
  }, undefined);
  const firstPrice = baseline?.price ?? currentPrice;
  const delta = currentPrice - firstPrice;
  const deltaPct = firstPrice > 0 ? (delta / firstPrice) * 100 : 0;
  const positive = delta >= 0;

  const series = useMemo<readonly LightweightChartSeriesSpec[]>(() => {
    if (visible.length === 0) return [];
    return [
      {
        kind: "area",
        tone: positive ? "ok" : "destructive",
        data: visible.map((pt) => ({ time: pt.time, value: pt.price })),
        priceLine: Number.isFinite(currentPrice)
          ? { price: currentPrice, title: "Mark", tone: "brand", axisLabelVisible: false }
          : undefined,
      },
    ];
  }, [visible, positive, currentPrice]);

  const [settled, setSettled] = useState<{ ticker: string; timeRange: MarketTimeRange } | null>(null);
  if (!loading && (settled?.ticker !== ticker || settled.timeRange !== timeRange)) {
    setSettled({ ticker, timeRange });
  }
  const settledForSelection = settled?.ticker === ticker && settled.timeRange === timeRange;
  const showDelta = baseline !== undefined && (!loading || settledForSelection);
  const headerLeft = showHeader ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-mono text-2xl font-bold whitespace-nowrap text-foreground tabular-nums">{safeFormatPrice(currentPrice)}</span>
      {showDelta ? (
        <>
          <Badge variant={positive ? "ok" : "destructive"} className="shrink-0 font-mono whitespace-nowrap tabular-nums">
            {positive ? "+" : ""}
            {deltaPct.toFixed(2)}%
          </Badge>
          <span className="font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            {positive ? "+" : ""}
            {safeFormatPrice(delta)} ({timeRange})
          </span>
        </>
      ) : null}
    </div>
  ) : undefined;

  return (
    <LightweightChartBase
      ariaLabel={`$${ticker} perpetual price chart`}
      series={series}
      timeRange={showHeader ? timeRange : undefined}
      onTimeRangeChange={showHeader ? onTimeRangeChange : undefined}
      headerLeft={headerLeft}
      formatPrice={formatPrice}
      height={height}
      fillHeight={fillHeight}
      loading={loading}
      error={error}
      emptyMessage={`No price history for $${ticker} yet.`}
      className={cn(className)}
      {...props}
    />
  );
}
