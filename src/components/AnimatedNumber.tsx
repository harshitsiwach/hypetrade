"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  flashOnChange?: boolean;
  className?: string;
}

export function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 2,
  duration = 800,
  flashOnChange = true,
  className = "",
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prevRef = useRef(value);
  const rafRef = useRef<number>(0);
  const flashTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  const animate = useCallback(
    (from: number, to: number) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic for smooth deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(from + (to - from) * eased);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [duration]
  );

  useEffect(() => {
    const prev = prevRef.current;
    if (prev !== value) {
      animate(prev, value);

      if (flashOnChange) {
        setFlash(value > prev ? "up" : "down");
        if (flashTimeout.current) clearTimeout(flashTimeout.current);
        flashTimeout.current = setTimeout(() => setFlash(null), 600);
      }

      prevRef.current = value;
    }
  }, [value, animate, flashOnChange]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (flashTimeout.current) clearTimeout(flashTimeout.current);
    };
  }, []);

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span
      className={`inline-block transition-colors duration-300 ${
        flash === "up"
          ? "animate-flash-green"
          : flash === "down"
            ? "animate-flash-red"
            : ""
      } ${className}`}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
