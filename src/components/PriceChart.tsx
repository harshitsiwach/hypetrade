"use client";

import { useEffect, useRef } from "react";
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time, CandlestickSeries } from "lightweight-charts";
import { useMarketStore } from "@/store/market-store";

const INTERVALS = ["1m", "5m", "15m", "1h", "4h", "1d"];

export function PriceChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const { candles, selectedCoin, candleInterval, setCandleInterval, mids } = useMarketStore();

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: "transparent" },
        textColor: "#71717a",
        fontSize: 10,
      },
      grid: {
        vertLines: { color: "rgba(63, 63, 70, 0.2)" },
        horzLines: { color: "rgba(63, 63, 70, 0.2)" },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: "rgba(113, 113, 122, 0.4)", labelBackgroundColor: "#27272a" },
        horzLine: { color: "rgba(113, 113, 122, 0.4)", labelBackgroundColor: "#27272a" },
      },
      rightPriceScale: {
        borderColor: "rgba(63, 63, 70, 0.5)",
      },
      timeScale: {
        borderColor: "rgba(63, 63, 70, 0.5)",
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#ef4444",
      borderUpColor: "#10b981",
      borderDownColor: "#ef4444",
      wickUpColor: "#10b981",
      wickDownColor: "#ef4444",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!seriesRef.current || candles.length === 0) return;

    const data: CandlestickData[] = candles.map((c) => ({
      time: (c.t / 1000) as Time,
      open: parseFloat(c.o),
      high: parseFloat(c.h),
      low: parseFloat(c.l),
      close: parseFloat(c.c),
    }));

    seriesRef.current.setData(data);
  }, [candles]);

  const mid = mids[selectedCoin];
  const prevDayPx = useMarketStore((s) => {
    const idx = s.meta?.universe.findIndex((u) => u.name === selectedCoin) ?? -1;
    return idx >= 0 ? s.assetCtxs[idx]?.prevDayPx : undefined;
  });

  const change24h = mid && prevDayPx
    ? ((parseFloat(mid) - parseFloat(prevDayPx)) / parseFloat(prevDayPx)) * 100
    : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Chart header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">{selectedCoin}-USD</span>
          {mid && (
            <span className="text-sm font-mono text-white">
              ${parseFloat(mid).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          )}
          {prevDayPx && (
            <span className={`text-xs font-mono ${change24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {change24h >= 0 ? "+" : ""}{change24h.toFixed(2)}%
            </span>
          )}
        </div>

        {/* Interval selector */}
        <div className="flex gap-0.5">
          {INTERVALS.map((interval) => (
            <button
              key={interval}
              onClick={() => setCandleInterval(interval)}
              className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                candleInterval === interval
                  ? "bg-zinc-700 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {interval}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div ref={chartContainerRef} className="flex-1 min-h-0" />
    </div>
  );
}
