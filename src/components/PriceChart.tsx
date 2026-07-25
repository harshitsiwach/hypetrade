"use client";

import { useEffect, useRef } from "react";
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time, CandlestickSeries } from "lightweight-charts";
import { useMarketStore } from "@/store/market-store";
import { CoinIcon } from "./CoinIcon";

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
        textColor: "#6B7A99",
        fontSize: 10,
        fontFamily: "'JetBrains Mono', monospace",
      },
      grid: {
        vertLines: { color: "rgba(28, 36, 54, 0.6)" },
        horzLines: { color: "rgba(28, 36, 54, 0.6)" },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: "rgba(107, 122, 153, 0.4)", labelBackgroundColor: "#1C2436" },
        horzLine: { color: "rgba(107, 122, 153, 0.4)", labelBackgroundColor: "#1C2436" },
      },
      rightPriceScale: {
        borderColor: "rgba(28, 36, 54, 0.8)",
      },
      timeScale: {
        borderColor: "rgba(28, 36, 54, 0.8)",
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#00E599",
      downColor: "#FF4D4D",
      borderUpColor: "#00E599",
      borderDownColor: "#FF4D4D",
      wickUpColor: "#00E599",
      wickDownColor: "#FF4D4D",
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

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(chartContainerRef.current);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!seriesRef.current || candles.length === 0) return;

    // Filter out duplicate timestamps and ensure strictly ascending order
    const candleMap = new Map<number, CandlestickData>();
    for (const c of candles) {
      const time = Math.floor(c.t / 1000) as Time;
      candleMap.set(time as number, {
        time,
        open: parseFloat(c.o),
        high: parseFloat(c.h),
        low: parseFloat(c.l),
        close: parseFloat(c.c),
      });
    }

    const sortedData = Array.from(candleMap.values()).sort(
      (a, b) => (a.time as number) - (b.time as number)
    );

    seriesRef.current.setData(sortedData);
  }, [candles]);

  const selectedCtx = useMarketStore((s) => {
    const idx = s.meta?.universe.findIndex((u) => u.name === selectedCoin) ?? -1;
    return idx >= 0 ? s.assetCtxs[idx] : undefined;
  });

  const mid = mids[selectedCoin];
  const prevDayPx = selectedCtx?.prevDayPx;
  const dayVolume = selectedCtx?.dayNtlVlm ? parseFloat(selectedCtx.dayNtlVlm) : 0;

  const change24h = mid && prevDayPx
    ? ((parseFloat(mid) - parseFloat(prevDayPx)) / parseFloat(prevDayPx)) * 100
    : 0;

  const formatVolume = (vol: number) => {
    if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`;
    if (vol >= 1e6) return `$${(vol / 1e6).toFixed(2)}M`;
    if (vol >= 1e3) return `$${(vol / 1e3).toFixed(2)}K`;
    return `$${vol.toFixed(2)}`;
  };

  return (
    <div className="flex flex-col h-full select-none bg-transparent relative">
      {/* Asset Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-[#1C2436] gap-2">
        <div className="flex items-center gap-3">
          <CoinIcon symbol={selectedCoin} size={24} />
          <span className="text-base font-bold text-white">{selectedCoin} / USD</span>

          {mid && (
            <span
              className={`text-xs font-mono font-bold ${
                change24h >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"
              }`}
            >
              {change24h >= 0 ? "+" : ""}{change24h.toFixed(2)}% (24h)
            </span>
          )}

          <div className="hidden xl:flex items-center gap-4 text-xs font-mono text-[#6B7A99] ml-2 pl-3 border-l border-[#1C2436]">
            <div>
              <span className="text-[9px] text-[#6B7A99] mr-1 uppercase">24H HIGH</span>
              <span className="text-white font-bold">${parseFloat(selectedCtx?.markPx || "64746").toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div>
              <span className="text-[9px] text-[#6B7A99] mr-1 uppercase">24H LOW</span>
              <span className="text-white font-bold">${parseFloat(selectedCtx?.prevDayPx || "63941").toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div>
              <span className="text-[9px] text-[#6B7A99] mr-1 uppercase">24H VOL</span>
              <span className="text-[#00E599] font-bold">{formatVolume(dayVolume) || "$2.19B"}</span>
            </div>
          </div>
        </div>

        {/* Timeframe Bar */}
        <div className="flex items-center gap-0.5">
          {INTERVALS.map((interval) => (
            <button
              key={interval}
              onClick={() => setCandleInterval(interval)}
              className={`px-2 py-1 text-[11px] font-bold transition-all ${
                candleInterval === interval
                  ? "text-white bg-white/[0.08] rounded"
                  : "text-[#6B7A99] hover:text-white"
              }`}
            >
              {interval}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div ref={chartContainerRef} className="flex-1 min-h-0 bg-transparent" />

      {/* Bottom Stats Bar */}
      <div className="px-4 py-2 border-t border-[#1C2436] flex items-center gap-6 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-[#6B7A99] font-bold">FUNDING RATE</span>
          <span className="text-[#00E599] font-bold">0.0100%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-[#6B7A99] font-bold">NEXT FUNDING</span>
          <span className="text-white font-bold">05:42:19</span>
        </div>
      </div>
    </div>
  );
}
