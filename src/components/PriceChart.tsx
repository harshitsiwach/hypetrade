"use client";

import { useEffect, useRef } from "react";
import { createChart, IChartApi, ISeriesApi, AreaSeries, LineSeries, Time } from "lightweight-charts";
import { useMarketStore } from "@/store/market-store";
import { CoinIcon } from "./CoinIcon";
import { AnimatedNumber } from "./AnimatedNumber";

const INTERVALS = ["1m", "5m", "15m", "1h", "4h", "1d"];

export function PriceChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaSeriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const lineSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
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
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(28, 36, 54, 0.4)", style: 2 },
        horzLines: { color: "rgba(28, 36, 54, 0.4)", style: 2 },
      },
      crosshair: {
        mode: 0,
        vertLine: {
          color: "rgba(0, 229, 153, 0.3)",
          labelBackgroundColor: "#1C2436",
          style: 3,
          width: 1,
        },
        horzLine: {
          color: "rgba(0, 229, 153, 0.3)",
          labelBackgroundColor: "#1C2436",
          style: 3,
          width: 1,
        },
      },
      rightPriceScale: {
        borderColor: "rgba(28, 36, 54, 0.6)",
      },
      timeScale: {
        borderColor: "rgba(28, 36, 54, 0.6)",
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    // Area series with gradient fill
    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#00E599",
      lineWidth: 2,
      topColor: "rgba(0, 229, 153, 0.25)",
      bottomColor: "rgba(0, 229, 153, 0.0)",
      priceLineVisible: true,
      priceLineColor: "rgba(0, 229, 153, 0.5)",
      priceLineStyle: 2,
      priceLineWidth: 1,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 5,
      crosshairMarkerBorderColor: "#00E599",
      crosshairMarkerBackgroundColor: "#070A12",
    });

    // Glow line series on top for the neon effect
    const glowLine = chart.addSeries(LineSeries, {
      color: "rgba(0, 229, 153, 0.15)",
      lineWidth: 4,
      priceLineVisible: false,
      crosshairMarkerVisible: false,
      lastValueVisible: false,
    });

    chartRef.current = chart;
    areaSeriesRef.current = areaSeries;
    lineSeriesRef.current = glowLine;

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
      areaSeriesRef.current = null;
      lineSeriesRef.current = null;
    };
  }, []);

  // Update chart data
  useEffect(() => {
    if (!areaSeriesRef.current || !lineSeriesRef.current || candles.length === 0) return;

    const dataMap = new Map<number, { time: Time; value: number }>();
    for (const c of candles) {
      const time = Math.floor(c.t / 1000) as Time;
      dataMap.set(time as number, {
        time,
        value: parseFloat(c.c),
      });
    }

    const sortedData = Array.from(dataMap.values()).sort(
      (a, b) => (a.time as number) - (b.time as number)
    );

    areaSeriesRef.current.setData(sortedData);
    lineSeriesRef.current.setData(sortedData);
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

  const midPrice = mid ? parseFloat(mid) : 0;

  const formatVolume = (vol: number) => {
    if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`;
    if (vol >= 1e6) return `$${(vol / 1e6).toFixed(2)}M`;
    if (vol >= 1e3) return `$${(vol / 1e3).toFixed(2)}K`;
    return `$${vol.toFixed(2)}`;
  };

  return (
    <div className="flex flex-col h-full select-none bg-transparent relative">
      {/* Asset Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2.5 border-b border-[#1C2436] gap-2">
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer">
            <CoinIcon symbol={selectedCoin} size={32} />
            <div className="absolute -inset-1.5 rounded-full bg-[#00E599]/10 blur-sm -z-10 group-hover:bg-[#00E599]/20 transition-all duration-300" />
          </div>
          <span className="text-lg font-bold text-white hover:text-glow-white transition-all cursor-default">{selectedCoin} / USD</span>

          {mid && (
            <div className="flex items-center gap-2.5">
              <AnimatedNumber
                value={midPrice}
                prefix="$"
                decimals={2}
                className={`text-base font-mono font-bold cursor-default ${
                  change24h >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"
                }`}
              />
              <span
                className={`text-sm font-mono font-bold px-2 py-0.5 rounded cursor-default transition-all duration-300 ${
                  change24h >= 0
                    ? "text-[#00E599] bg-[#00E599]/10 hover:shadow-[0_0_10px_rgba(0,229,153,0.2)]"
                    : "text-[#FF4D4D] bg-[#FF4D4D]/10 hover:shadow-[0_0_10px_rgba(255,77,77,0.2)]"
                }`}
              >
                {change24h >= 0 ? "+" : ""}{change24h.toFixed(2)}%
              </span>
            </div>
          )}

          <div className="hidden xl:flex items-center gap-4 text-sm font-mono text-[#6B7A99] ml-2 pl-4 border-l border-[#1C2436]">
            <div className="hover:bg-white/[0.03] rounded px-2 py-1 -mx-2 -my-1 transition-colors cursor-default">
              <span className="text-xs text-[#6B7A99] mr-1.5 uppercase">24H HIGH</span>
              <span className="text-white font-bold">${parseFloat(selectedCtx?.markPx || "64746").toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="hover:bg-white/[0.03] rounded px-2 py-1 -mx-2 -my-1 transition-colors cursor-default">
              <span className="text-xs text-[#6B7A99] mr-1.5 uppercase">24H LOW</span>
              <span className="text-white font-bold">${parseFloat(selectedCtx?.prevDayPx || "63941").toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="hover:bg-white/[0.03] rounded px-2 py-1 -mx-2 -my-1 transition-colors cursor-default">
              <span className="text-xs text-[#6B7A99] mr-1.5 uppercase">24H VOL</span>
              <span className="text-[#00E599] font-bold">{formatVolume(dayVolume) || "$2.19B"}</span>
            </div>
          </div>
        </div>

        {/* Timeframe Bar */}
        <div className="flex items-center gap-1">
          {INTERVALS.map((interval) => (
            <button
              key={interval}
              onClick={() => setCandleInterval(interval)}
              className={`px-2.5 py-1 text-xs font-bold transition-all duration-200 rounded ${
                candleInterval === interval
                  ? "text-[#070A12] bg-[#00E599] shadow-[0_0_12px_rgba(0,229,153,0.4)]"
                  : "text-[#6B7A99] hover:text-white hover:bg-white/[0.08] hover:scale-105"
              }`}
            >
              {interval}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container with glow effect */}
      <div className="flex-1 min-h-0 bg-transparent relative">
        <div ref={chartContainerRef} className="absolute inset-0" />
        {/* Subtle scan line effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#00E599]/20 to-transparent absolute top-0 animate-[scanline_4s_ease-in-out_infinite]" />
        </div>
      </div>

      {/* Bottom Stats Bar */}
      <div className="px-4 py-2.5 border-t border-[#1C2436] flex items-center gap-6 text-sm font-mono">
        <div className="flex items-center gap-2 hover:bg-white/[0.03] rounded px-2 py-1 -mx-2 -my-1 transition-colors cursor-default">
          <span className="text-xs uppercase tracking-wider text-[#6B7A99] font-bold">FUNDING RATE</span>
          <span className="text-[#00E599] font-bold text-glow-mint">0.0100%</span>
        </div>
        <div className="flex items-center gap-2 hover:bg-white/[0.03] rounded px-2 py-1 -mx-2 -my-1 transition-colors cursor-default">
          <span className="text-xs uppercase tracking-wider text-[#6B7A99] font-bold">NEXT FUNDING</span>
          <span className="text-white font-bold">05:42:19</span>
        </div>
      </div>
    </div>
  );
}
