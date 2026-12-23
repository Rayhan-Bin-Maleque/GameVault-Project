"use client";

import { useEffect, useRef, useState } from "react";

type HoldButtonProps = {
  text: string;
  label: string;
  className: string;
  lineColor: string;
  disabled?: boolean;
  onHold: () => void;
};

// Works only after it is held for 1 second. A line goes around the border to show the time.
export default function HoldButton({
  text,
  label,
  className,
  lineColor,
  disabled,
  onHold,
}: HoldButtonProps) {
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const timer = useRef<number>(undefined);

  // Stop the timer if the page closes while the button is held
  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  function startHold() {
    window.clearTimeout(timer.current);
    setIsHolding(true);
    timer.current = window.setTimeout(() => {
      setIsHolding(false);
      onHold();
    }, 1000);
  }

  function stopHold() {
    window.clearTimeout(timer.current);
    setIsHolding(false);
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      className={`relative touch-manipulation select-none hover:border-line hover:brightness-100 ${className}`}
      onPointerDown={(e) => {
        if (e.button === 0) {
          startHold();
        }
      }}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      // The keyboard works the same way: hold Enter or Space
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!e.repeat) {
            startHold();
          }
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          stopHold();
        }
      }}
      onBlur={stopHold}
      // Screen readers cannot hold. They send a click without a mouse (detail is 0).
      onClick={(e) => {
        if (e.detail === 0) {
          onHold();
        }
      }}
    >
      {/* pathLength={1} makes the whole border count as 1. The line is hidden at
          offset 1 and complete at offset 0. */}
      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-px size-[calc(100%+2px)] ${lineColor}`}
      >
        <rect
          x="1.5"
          y="1.5"
          rx="7"
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeDasharray={1}
          strokeDashoffset={isHolding ? 0 : 1}
          className={`h-[calc(100%-3px)] w-[calc(100%-3px)] transition-[stroke-dashoffset] ease-linear ${
            isHolding ? "duration-1000" : "duration-200"
          }`}
        />
      </svg>
      {text}
    </button>
  );
}
