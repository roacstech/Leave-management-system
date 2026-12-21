"use client";

import React, { useEffect, useState } from "react";

const CLOCKS = [
  { label: "USA", timeZone: "America/New_York" },
  { label: "India", timeZone: "Asia/Kolkata" },
  { label: "Kenya", timeZone: "Africa/Nairobi" },
  { label: "Chile", timeZone: "America/Santiago" },
  { label: "Reunion", timeZone: "Indian/Reunion" },
];

function getTimeParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);

  const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10) % 24;
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
  const second = parseInt(parts.find((p) => p.type === "second")?.value || "0", 10);

  const digital = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .toLowerCase();

  return { hour, minute, second, digital };
}

function AnalogDial({
  hour,
  minute,
  second,
}: {
  hour: number;
  minute: number;
  second: number;
}) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = (minute + second / 60) * 6;
  const secondAngle = second * 6;

  return (
    <svg viewBox="0 0 100 100" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0">
      {/* Face */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="2.5"
      />
      {/* 12 Hour Tick Marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const isMajor = i % 3 === 0;
        return (
          <line
            key={i}
            x1="50"
            y1={isMajor ? "9" : "11"}
            x2="50"
            y2="16"
            stroke={isMajor ? "#334155" : "#94a3b8"}
            strokeWidth={isMajor ? "2.5" : "1.5"}
            strokeLinecap="round"
            transform={`rotate(${i * 30} 50 50)`}
          />
        );
      })}
      {/* Hour Hand (Red) */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="29"
        stroke="#dc2626"
        strokeWidth="3.5"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 50 50)`}
      />
      {/* Minute Hand (Black) */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="20"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 50 50)`}
      />
      {/* Second Hand */}
      <line
        x1="50"
        y1="56"
        x2="50"
        y2="16"
        stroke="#2563eb"
        strokeWidth="1.4"
        strokeLinecap="round"
        transform={`rotate(${secondAngle} 50 50)`}
      />
      {/* Center Cap */}
      <circle cx="50" cy="50" r="3" fill="#000000" />
      <circle cx="50" cy="50" r="1.4" fill="#dc2626" />
    </svg>
  );
}

export default function WorldAnalogClocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#F6F5F1] border border-slate-200/90 rounded-lg px-4 py-3.5 shadow-2xs flex items-center justify-around gap-2 sm:gap-4 overflow-x-auto">
      {CLOCKS.map((clock) => {
        const parts = now
          ? getTimeParts(now, clock.timeZone)
          : { hour: 0, minute: 0, second: 0, digital: "--:--" };

        return (
          <div
            key={clock.label}
            className="flex flex-col items-center gap-1 min-w-[68px] shrink-0"
          >
            <AnalogDial
              hour={parts.hour}
              minute={parts.minute}
              second={parts.second}
            />
            <span className="text-xs font-medium text-slate-900 leading-tight mt-0.5">
              {clock.label}
            </span>
            <span className="text-xs font-medium text-slate-700 tabular-nums leading-tight">
              {parts.digital}
            </span>
          </div>
        );
      })}
    </div>
  );
}
