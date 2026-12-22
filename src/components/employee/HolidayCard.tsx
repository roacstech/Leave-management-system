"use client";

import React from "react";
import { Calendar, Sparkles, Snowflake, Star, Sun, PartyPopper } from "lucide-react";

interface HolidayCardProps {
  title: string | null;
  dateLabel: string;
}

type HolidayKind =
  | "christmas"
  | "newyear"
  | "diwali"
  | "pongal"
  | "national"
  | "eid"
  | "holi"
  | "default"
  | "none";

type HolidayTheme = {
  kind: HolidayKind;
  bgClass: string;
  borderClass: string;
  labelClass: string;
  titleClass: string;
  dateClass: string;
  badgeBg: string;
  iconColor: string;
  tagBg: string;
  tagText: string;
  tag: string;
};

function getHolidayTheme(title: string | null): HolidayTheme {
  if (!title) {
    return {
      kind: "none",
      bgClass: "bg-white",
      borderClass: "border-slate-200/90",
      labelClass: "text-slate-500",
      titleClass: "text-slate-900",
      dateClass: "text-slate-400",
      badgeBg: "bg-slate-50 border border-slate-200/80",
      iconColor: "text-slate-400",
      tagBg: "bg-slate-100",
      tagText: "text-slate-500",
      tag: "",
    };
  }

  const t = title.toLowerCase();

  // Matches Christmas and common typos like "Crismistmas", "Xmas", "Chritmas"
  if (/christ|crism|chrit|xmas|santa|noel/.test(t)) {
    return {
      kind: "christmas",
      bgClass: "bg-[#164E3B]",
      borderClass: "border-[#123f30]",
      labelClass: "text-emerald-100/85",
      titleClass: "text-white",
      dateClass: "text-emerald-100/90",
      badgeBg: "bg-white/15 border border-white/20",
      iconColor: "text-white",
      tagBg: "bg-[#B91C1C]",
      tagText: "text-white",
      tag: "Festive",
    };
  }

  if (/new\s*year|nyd/.test(t)) {
    return {
      kind: "newyear",
      bgClass: "bg-[#0F2942]",
      borderClass: "border-[#0b1f33]",
      labelClass: "text-slate-200/85",
      titleClass: "text-white",
      dateClass: "text-amber-200/90",
      badgeBg: "bg-white/12 border border-white/20",
      iconColor: "text-amber-300",
      tagBg: "bg-amber-400/20",
      tagText: "text-amber-200",
      tag: "Celebration",
    };
  }

  if (/diwali|deepavali|lamp/.test(t)) {
    return {
      kind: "diwali",
      bgClass: "bg-[#3B1E4E]",
      borderClass: "border-[#2f173e]",
      labelClass: "text-purple-100/85",
      titleClass: "text-white",
      dateClass: "text-amber-200/90",
      badgeBg: "bg-white/12 border border-white/20",
      iconColor: "text-amber-300",
      tagBg: "bg-amber-400/20",
      tagText: "text-amber-200",
      tag: "Festival",
    };
  }

  if (/pongal|sankranti|makar|onam|harvest|ugadi|vishu/.test(t)) {
    return {
      kind: "pongal",
      bgClass: "bg-[#8C4A1E]",
      borderClass: "border-[#733c17]",
      labelClass: "text-amber-100/85",
      titleClass: "text-white",
      dateClass: "text-amber-100/90",
      badgeBg: "bg-white/15 border border-white/20",
      iconColor: "text-amber-200",
      tagBg: "bg-white/15",
      tagText: "text-white",
      tag: "Harvest",
    };
  }

  if (/independence|republic|gandhi|jayanti/.test(t)) {
    return {
      kind: "national",
      bgClass: "bg-[#0B3566]",
      borderClass: "border-[#08284e]",
      labelClass: "text-blue-100/85",
      titleClass: "text-white",
      dateClass: "text-blue-100/90",
      badgeBg: "bg-white/12 border border-white/20",
      iconColor: "text-white",
      tagBg: "bg-white/15",
      tagText: "text-white",
      tag: "National",
    };
  }

  if (/eid|ramzan|ramadan|bakrid|milad/.test(t)) {
    return {
      kind: "eid",
      bgClass: "bg-[#0F4C4C]",
      borderClass: "border-[#0b3b3b]",
      labelClass: "text-teal-100/85",
      titleClass: "text-white",
      dateClass: "text-teal-100/90",
      badgeBg: "bg-white/12 border border-white/20",
      iconColor: "text-amber-200",
      tagBg: "bg-white/15",
      tagText: "text-teal-50",
      tag: "Festival",
    };
  }

  if (/holi/.test(t)) {
    return {
      kind: "holi",
      bgClass: "bg-[#6B214F]",
      borderClass: "border-[#561a3f]",
      labelClass: "text-pink-100/85",
      titleClass: "text-white",
      dateClass: "text-pink-100/90",
      badgeBg: "bg-white/12 border border-white/20",
      iconColor: "text-amber-200",
      tagBg: "bg-white/15",
      tagText: "text-white",
      tag: "Festival",
    };
  }

  return {
    kind: "default",
    bgClass: "bg-[#013F7C]",
    borderClass: "border-[#013161]",
    labelClass: "text-blue-100/85",
    titleClass: "text-white",
    dateClass: "text-blue-100/90",
    badgeBg: "bg-white/15 border border-white/20",
    iconColor: "text-white",
    tagBg: "bg-white/15",
    tagText: "text-white",
    tag: "Holiday",
  };
}

function FullCardScene({ kind }: { kind: HolidayKind }) {
  if (kind === "christmas") {
    return (
      <svg
        viewBox="0 0 260 120"
        preserveAspectRatio="xMaxYMax slice"
        className="w-full h-full"
        fill="none"
        aria-hidden="true"
      >
        {/* Back pine silhouettes */}
        <path d="M168 120L192 72L216 120Z" fill="#1F6B52" />
        <path d="M196 120L226 52L256 120Z" fill="#1C5F48" />
        {/* Main tree */}
        <g className="holiday-sway">
          <path d="M226 24L202 62H214L194 94H258L238 62H250L226 24Z" fill="#0F3A2B" />
          <path d="M226 24L209 52H221L206 78H246L231 52H243L226 24Z" fill="#1E6B50" />
          <circle cx="226" cy="21" r="4" fill="#FBBF24" className="holiday-twinkle" />
          <circle cx="218" cy="60" r="2.6" fill="#DC2626" />
          <circle cx="234" cy="70" r="2.6" fill="#FBBF24" />
          <circle cx="222" cy="82" r="2.4" fill="#DC2626" />
        </g>
        {/* Subtle ground hill */}
        <ellipse cx="210" cy="126" rx="95" ry="20" fill="#FFFFFF" fillOpacity="0.10" />
      </svg>
    );
  }

  if (kind === "newyear") {
    return (
      <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
        <g className="holiday-twinkle">
          <circle cx="210" cy="54" r="32" stroke="#FBBF24" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 5" />
          <path d="M210 18V32M210 76V90M174 54H188M232 54H246M185 29L195 39M225 69L235 79M235 29L225 39M195 69L185 79" stroke="#FBBF24" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="210" cy="54" r="4" fill="#FBBF24" fillOpacity="0.85" />
        </g>
        <circle cx="155" cy="96" r="24" fill="#FFFFFF" fillOpacity="0.05" />
        <circle cx="240" cy="98" r="18" fill="#FBBF24" fillOpacity="0.08" />
      </svg>
    );
  }

  if (kind === "diwali") {
    return (
      <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="212" cy="58" r="44" fill="#F59E0B" fillOpacity="0.08" />
        <circle cx="212" cy="58" r="28" fill="#F59E0B" fillOpacity="0.12" className="holiday-twinkle" />
        <path d="M180 76C180 91 194 100 212 100C230 100 244 91 244 76H180Z" fill="#D97706" fillOpacity="0.75" />
        <path d="M212 36C205 49 201 57 201 64C201 70.5 206 76 212 76C218 76 223 70.5 223 64C223 57 219 49 212 36Z" fill="#FBBF24" className="holiday-twinkle" />
        <circle cx="212" cy="64" r="4.5" fill="#FEF3C7" />
      </svg>
    );
  }

  if (kind === "pongal") {
    return (
      <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="222" cy="78" r="48" fill="#FFFFFF" fillOpacity="0.08" />
        <circle cx="222" cy="78" r="32" fill="#FBBF24" fillOpacity="0.18" />
        <circle cx="222" cy="78" r="18" fill="#FCD34D" fillOpacity="0.7" />
        <path d="M174 114C198 92 226 92 260 112V120H174V114Z" fill="#15803D" fillOpacity="0.45" />
      </svg>
    );
  }

  if (kind === "eid") {
    return (
      <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
        <path d="M216 26A30 30 0 1 0 228 84A24 24 0 1 1 216 26Z" fill="#FDE68A" fillOpacity="0.82" className="holiday-sway" />
        <path d="M226 38L228.5 44L234.5 46.5L228.5 49L226 55L223.5 49L217.5 46.5L223.5 44L226 38Z" fill="#FDE68A" className="holiday-twinkle" />
        <circle cx="176" cy="30" r="2" fill="#FFFFFF" fillOpacity="0.5" className="holiday-twinkle" />
        <circle cx="164" cy="88" r="2.2" fill="#FFFFFF" fillOpacity="0.35" />
      </svg>
    );
  }

  if (kind === "holi") {
    return (
      <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="222" cy="38" r="26" fill="#EC4899" fillOpacity="0.4" />
        <circle cx="242" cy="84" r="30" fill="#06B6D4" fillOpacity="0.35" />
        <circle cx="188" cy="88" r="20" fill="#FBBF24" fillOpacity="0.42" className="holiday-twinkle" />
      </svg>
    );
  }

  if (kind === "none") return null;

  return (
    <svg viewBox="0 0 260 120" preserveAspectRatio="xMaxYMax slice" className="w-full h-full" fill="none" aria-hidden="true">
      <circle cx="224" cy="88" r="56" fill="#FFFFFF" fillOpacity="0.06" />
      <circle cx="224" cy="88" r="34" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="4 5" className="holiday-spin" />
    </svg>
  );
}

const SNOW_FLAKES = [
  { left: "12%", delay: "0s", duration: "4.6s", size: 4 },
  { left: "32%", delay: "1.1s", duration: "5.2s", size: 3 },
  { left: "54%", delay: "0.4s", duration: "4.2s", size: 4.5 },
  { left: "72%", delay: "1.9s", duration: "5.5s", size: 3.5 },
  { left: "88%", delay: "0.8s", duration: "4.8s", size: 4 },
];

export default function HolidayCard({ title, dateLabel }: HolidayCardProps) {
  const theme = getHolidayTheme(title);

  const renderIcon = () => {
    switch (theme.kind) {
      case "christmas":
        return <Snowflake className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
      case "newyear":
        return <PartyPopper className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
      case "diwali":
      case "holi":
        return <Sparkles className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
      case "pongal":
        return <Sun className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
      case "eid":
        return <Star className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
      default:
        return <Calendar className={`w-3.5 h-3.5 ${theme.iconColor}`} />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden px-5 py-4 rounded-lg border shadow-xs flex flex-col justify-center ${theme.bgClass} ${theme.borderClass}`}
    >
      {/* Full-card flat vector scene */}
      {theme.kind !== "none" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
        >
          <FullCardScene kind={theme.kind} />
        </div>
      )}

      {/* Christmas falling snow */}
      {theme.kind === "christmas" &&
        SNOW_FLAKES.map((f, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 rounded-full bg-white/80 holiday-snow"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              animationDelay: f.delay,
              animationDuration: f.duration,
            }}
          />
        ))}

      {/* Card Content */}
      <div className="relative z-10">
        <div className={`text-xs font-normal flex items-center justify-between gap-2 ${theme.labelClass}`}>
          <span>Next Public Holiday</span>
          <span className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${theme.badgeBg}`}>
            {renderIcon()}
          </span>
        </div>

        <div className={`mt-1.5 text-base font-medium truncate pr-10 ${theme.titleClass}`}>
          {title || "No upcoming holidays"}
        </div>

        <div className="mt-1.5 flex items-center gap-2">
          <span className={`text-xs tabular-nums ${theme.dateClass}`}>{dateLabel}</span>
          {theme.tag && (
            <span className={`px-1.5 py-0.5 rounded-sm text-[10px] font-medium ${theme.tagBg} ${theme.tagText}`}>
              {theme.tag}
            </span>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes holidaySnow {
          0% {
            transform: translateY(-6px) translateX(0px);
            opacity: 0;
          }
          15% {
            opacity: 0.9;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(125px) translateX(10px);
            opacity: 0;
          }
        }

        @keyframes holidaySway {
          0%,
          100% {
            transform: rotate(-1.5deg);
          }
          50% {
            transform: rotate(1.5deg);
          }
        }

        @keyframes holidayTwinkle {
          0%,
          100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes holidaySpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .holiday-snow {
          animation: holidaySnow linear infinite;
        }

        .holiday-sway {
          transform-box: fill-box;
          transform-origin: bottom center;
          animation: holidaySway 5s ease-in-out infinite;
        }

        .holiday-twinkle {
          animation: holidayTwinkle 2.8s ease-in-out infinite;
        }

        .holiday-spin {
          transform-box: fill-box;
          transform-origin: center;
          animation: holidaySpin 28s linear infinite;
        }
      `}</style>
    </div>
  );
}
