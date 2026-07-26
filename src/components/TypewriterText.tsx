"use client";

import { useEffect, useState, useRef } from "react";

interface TypewriterTextProps {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  showCursor?: boolean;
  cursorChar?: string;
  loop?: boolean;
}

export function TypewriterText({
  text,
  speed = 50,
  delay = 0,
  className = "",
  showCursor = true,
  cursorChar = "▌",
  loop = false,
}: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    indexRef.current = 0;
    setDisplayed("");
    setIsTyping(false);

    const startTyping = () => {
      setIsTyping(true);
      const type = () => {
        if (indexRef.current < text.length) {
          setDisplayed(text.slice(0, indexRef.current + 1));
          indexRef.current++;
          timeoutRef.current = setTimeout(type, speed);
        } else if (loop) {
          timeoutRef.current = setTimeout(() => {
            indexRef.current = 0;
            setDisplayed("");
            timeoutRef.current = setTimeout(type, speed * 10);
          }, 3000);
        } else {
          setIsTyping(false);
        }
      };
      timeoutRef.current = setTimeout(type, delay);
    };

    startTyping();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, speed, delay, loop]);

  return (
    <span className={`inline-block ${className}`}>
      {displayed}
      {showCursor && (
        <span
          className={`inline-block ml-0.5 ${
            isTyping ? "animate-pulse" : "animate-blink"
          } text-[#00E599]`}
        >
          {cursorChar}
        </span>
      )}
    </span>
  );
}
