"use client";

import { useState, useEffect, useRef } from "react";

interface CountdownTimerProps {
  targetDate: string;
  onFinished?: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(target: number): TimeLeft | null {
  const diff = target - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const UNITS: { key: keyof TimeLeft; label: string }[] = [
  { key: "days", label: "Días" },
  { key: "hours", label: "Horas" },
  { key: "minutes", label: "Min" },
  { key: "seconds", label: "Seg" },
];

export function CountdownTimer({ targetDate, onFinished }: CountdownTimerProps) {
  const targetMs = useRef(new Date(targetDate).getTime());
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    computeTimeLeft(targetMs.current)
  );
  const finishedRef = useRef(false);

  useEffect(() => {
    targetMs.current = new Date(targetDate).getTime();
    finishedRef.current = false;
    setTimeLeft(computeTimeLeft(targetMs.current));
  }, [targetDate]);

  useEffect(() => {
    const interval = setInterval(() => {
      const tl = computeTimeLeft(targetMs.current);
      setTimeLeft(tl);
      if (!tl && !finishedRef.current) {
        finishedRef.current = true;
        onFinished?.();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [onFinished]);

  if (!timeLeft) return null;

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-white/60">
        Largamos en...
      </p>
      <div className="flex items-center gap-2 sm:gap-3">
        {UNITS.map(({ key, label }, i) => (
          <div key={key} className="flex items-center gap-2 sm:gap-3">
            <div className="flex flex-col items-center gap-1">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm sm:h-20 sm:w-20">
                <span className="font-mono text-3xl font-bold text-white sm:text-4xl">
                  {String(timeLeft[key]).padStart(2, "0")}
                </span>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-widest text-white/50">
                {label}
              </span>
            </div>
            {i < UNITS.length - 1 && (
              <span className="mb-5 text-2xl font-bold text-white/30">:</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
