"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import TodayAttendanceCard from "@/components/admin/TodayAttendanceCard";
import WorldAnalogClocks from "@/components/admin/WorldAnalogClocks";
import MonthlyEmployeeLeavesCard from "@/components/admin/MonthlyEmployeeLeavesCard";
import { getSession } from "next-auth/react";
import {
  Users,
  Clock,
  CheckCircle2,
  Calendar as CalendarIcon,
  UserCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Palmtree,
  CalendarDays,
  Briefcase,
  ArrowUpRight,
  Sparkles,
  Layers,
  FileText,
  PieChart,
  BarChart3,
  TrendingUp,
  Activity,
  Globe2,
} from "lucide-react";

// US Flag Miniature SVG
function USFlagIcon({ className = "w-4 h-3 shrink-0 rounded-xs shadow-2xs" }: { className?: string }) {
  return (
    <svg viewBox="0 0 741 390" className={className}>
      <rect width="741" height="390" fill="#B22234" />
      <path d="M0,30h741v30H0zM0,90h741v30H0zM0,150h741v30H0zM0,210h741v30H0zM0,270h741v30H0zM0,330h741v30H0z" fill="#FFFFFF" />
      <rect width="296.4" height="210" fill="#3C3B6E" />
      <g fill="#FFFFFF">
        {[
          [24.7, 17.5], [74.1, 17.5], [123.5, 17.5], [172.9, 17.5], [222.3, 17.5], [271.7, 17.5],
          [49.4, 35], [98.8, 35], [148.2, 35], [197.6, 35], [247, 35],
          [24.7, 52.5], [74.1, 52.5], [123.5, 52.5], [172.9, 52.5], [222.3, 52.5], [271.7, 52.5],
          [49.4, 70], [98.8, 70], [148.2, 70], [197.6, 70], [247, 70],
          [24.7, 87.5], [74.1, 87.5], [123.5, 87.5], [172.9, 87.5], [222.3, 87.5], [271.7, 87.5],
          [49.4, 105], [98.8, 105], [148.2, 105], [197.6, 105], [247, 105],
          [24.7, 122.5], [74.1, 122.5], [123.5, 122.5], [172.9, 122.5], [222.3, 122.5], [271.7, 122.5],
          [49.4, 140], [98.8, 140], [148.2, 140], [197.6, 140], [247, 140],
          [24.7, 157.5], [74.1, 157.5], [123.5, 157.5], [172.9, 157.5], [222.3, 157.5], [271.7, 157.5],
          [49.4, 175], [98.8, 175], [148.2, 175], [197.6, 175], [247, 175],
          [24.7, 192.5], [74.1, 192.5], [123.5, 192.5], [172.9, 192.5], [222.3, 192.5], [271.7, 192.5],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="6" />
        ))}
      </g>
    </svg>
  );
}

// India Flag Miniature SVG
function IndiaFlagIcon({ className = "w-4 h-3 shrink-0 rounded-xs shadow-2xs" }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 600" className={className}>
      <rect width="900" height="200" fill="#FF9933" />
      <rect y="200" width="900" height="200" fill="#FFFFFF" />
      <rect y="400" width="900" height="200" fill="#128807" />
      <circle cx="450" cy="300" r="60" fill="none" stroke="#000088" strokeWidth="6" />
      <circle cx="450" cy="300" r="12" fill="#000088" />
      <g stroke="#000088" strokeWidth="2">
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={i}
            x1="450"
            y1="300"
            x2={450 + 60 * Math.cos((i * 15 * Math.PI) / 180)}
            y2={300 + 60 * Math.sin((i * 15 * Math.PI) / 180)}
          />
        ))}
      </g>
    </svg>
  );
}

// Formatter matching Indian Embassy website format: "Thu, 27 Aug 2026, 3:23:46 am EDT"
function formatEmbassyTime(date: Date, timeZone: string, zoneAbbr?: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).formatToParts(date);

    const map: Record<string, string> = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });

    const dayPeriod = (map.dayPeriod || "").toLowerCase();
    const abbr = zoneAbbr ? ` ${zoneAbbr}` : "";
    return `${map.weekday}, ${map.day} ${map.month} ${map.year}, ${map.hour}:${map.minute}:${map.second} ${dayPeriod}${abbr}`;
  } catch {
    return date.toLocaleTimeString("en-US");
  }
}

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

interface MonthlyTrend {
  month: string;
  fullMonth?: string;
  year: number;
  approved: number;
  pending: number;
  rejected?: number;
  approvalRate?: number;
  total: number;
  percentage?: number;
}

interface PendingRequest {
  id: number;
  userId: number;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: "PENDING_TL" | "PENDING_ADMIN" | "APPROVED" | "REJECTED" | "CANCELLED";
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    team?: {
      name: string;
    } | null;
  };
  leaveType: {
    id: number;
    name: string;
    code: string;
  };
}

interface Holiday {
  id: number;
  name: string;
  date?: string;
  fromDate?: string;
  toDate?: string;
  description?: string | null;
}

interface StaffOnLeave {
  id: number;
  startDate: string;
  endDate: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    team?: {
      name: string;
    } | null;
  };
  leaveType: {
    id: number;
    name: string;
    code: string;
  };
}

interface LeaveTypeStat {
  id: number;
  name: string;
  code: string;
  annualAllocation: number;
  _count: {
    leaveRequests: number;
  };
}

interface TeamStat {
  id: number;
  name: string;
  totalMembers: number;
  onLeaveCount: number;
  presentCount: number;
  coverageRate: number;
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);

  // Live Dual Time (EDT & IST) & Session States
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [adminName, setAdminName] = useState("LMS Admin");

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    getSession().then((session) => {
      if (session?.user?.name) {
        setAdminName(session.user.name);
      }
    });
  }, []);

  // Dashboard Data States
  const [allRequests, setAllRequests] = useState<PendingRequest[]>([]);
  const [recentRequests, setRecentRequests] = useState<PendingRequest[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [onLeaveToday, setOnLeaveToday] = useState<StaffOnLeave[]>([]);
  const [leaveTypeStats, setLeaveTypeStats] = useState<LeaveTypeStat[]>([]);
  const [hoveredLeaveTypeIndex, setHoveredLeaveTypeIndex] = useState<number | null>(null);
  const [teams, setTeams] = useState<TeamStat[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [selectedTrendIndex, setSelectedTrendIndex] = useState<number | null>(null);
  const [stats, setStats] = useState({
    totalStaff: 0,
    employeeCount: 0,
    managerCount: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
    rejectedLeaves: 0,
    totalLeaves: 0,
  });

  // Interactive Calendar States
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const reqs: PendingRequest[] = data.calendarLeaves || data.recentLeaves || data.recentLeaveRequests || [];
          setAllRequests(reqs);
          setRecentRequests(reqs.slice(0, 5));
          setHolidays(data.upcomingHolidays || []);
          setOnLeaveToday(data.onLeaveStaff || []);
          setLeaveTypeStats(data.leaveTypeStats || []);
          setTeams(data.teams || []);
          setMonthlyTrends(data.monthlyTrends || []);

          const employeeCount = data.stats?.totalEmployees ?? 0;
          const leadCount = data.stats?.totalTls ?? 0;

          setStats({
            totalStaff: employeeCount,
            employeeCount,
            managerCount: leadCount,
            pendingLeaves: data.stats?.pendingLeaves ?? 0,
            approvedLeaves: data.stats?.approvedLeaves ?? 0,
            rejectedLeaves: data.stats?.rejectedLeaves ?? 0,
            totalLeaves: data.stats?.totalLeaves ?? 0,
          });
        }
      }
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Calendar Calculation Helpers
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  const monthName = currentCalendarDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentCalendarDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(new Date(year, month + 1, 1));
  };

  const handleTodayJump = () => {
    const now = new Date();
    setCurrentCalendarDate(now);
    setSelectedDate(now);
  };

  // Map of date string "YYYY-MM-DD" -> List of approved leave requests on that date (deduplicated)
  const leavesByDate = useMemo(() => {
    const map = new Map<string, PendingRequest[]>();
    const seen = new Set<string>();
    allRequests
      .filter((r) => r.status === "APPROVED")
      .forEach((r) => {
        const start = new Date(r.startDate);
        const end = new Date(r.endDate);
        const cur = new Date(start);
        while (cur <= end) {
          const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
          const uniqueKey = `${key}-${r.id}-${r.user?.id || r.user?.name}`;
          if (!seen.has(uniqueKey)) {
            seen.add(uniqueKey);
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(r);
          }
          cur.setDate(cur.getDate() + 1);
        }
      });
    return map;
  }, [allRequests]);

  // Map of date string "YYYY-MM-DD" -> Holiday
  const holidaysByDate = useMemo(() => {
    const map = new Map<string, Holiday>();
    holidays.forEach((h) => {
      const rawStart = h.fromDate || h.date || h.toDate;
      if (!rawStart) return;
      const start = new Date(rawStart);
      const rawEnd = h.toDate || h.fromDate || h.date;
      const end = rawEnd ? new Date(rawEnd) : start;
      const cur = new Date(start);
      while (cur <= end) {
        const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
        map.set(key, h);
        cur.setDate(cur.getDate() + 1);
      }
    });
    return map;
  }, [holidays]);

  const selectedDateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
  const staffOnLeaveForSelectedDate = leavesByDate.get(selectedDateKey) || [];

  // Deduplicate officers on leave (1 row per officer)
  const uniqueStaffOnLeaveForSelectedDate = useMemo(() => {
    const list = leavesByDate.get(selectedDateKey) || [];
    const userMap = new Map<string, PendingRequest>();
    list.forEach((item) => {
      const userKey = String(item.user?.id || item.user?.name || item.id);
      if (!userMap.has(userKey)) {
        userMap.set(userKey, item);
      }
    });
    return Array.from(userMap.values());
  }, [leavesByDate, selectedDateKey]);

  // Check if selected date is an Embassy Holiday
  const holidayOnSelectedDate = holidaysByDate.get(selectedDateKey);

  const onDutyCountForSelectedDate = Math.max(0, (stats.totalStaff || 0) - staffOnLeaveForSelectedDate.length);
  const dutyPercentageForSelectedDate = (stats.totalStaff || 0) > 0
    ? Math.round((onDutyCountForSelectedDate / (stats.totalStaff || 1)) * 100)
    : 100;

  const selectedDateFormatted = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const todayKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Approved
          </span>
        );
      case "PENDING_ADMIN":
      case "PENDING_TL":
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Pending Review
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  // Top Area Presence Donut Calculations
  const totalStaffCount = stats.totalStaff || 1;
  const onLeaveTodayCount = onLeaveToday.length;
  const presentTodayCount = Math.max(0, totalStaffCount - onLeaveTodayCount);
  const presentPercentage = Math.min(100, Math.max(0, Math.round((presentTodayCount / totalStaffCount) * 100)));
  const leavePercentage = Math.min(100, Math.max(0, 100 - presentPercentage));

  const topDonutRadius = 34;
  const topDonutCircumference = 2 * Math.PI * topDonutRadius;
  const topPresentDash = (presentPercentage / 100) * topDonutCircumference;

  const [greeting, setGreeting] = useState("Hello");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else if (hour >= 17 && hour < 21) setGreeting("Good evening");
    else setGreeting("Good night");

    getSession().then((session) => {
      if (session?.user?.name) {
        setAdminName(session.user.name);
      }
    });
  }, []);

  return (
    <div className="space-y-5 pb-16 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium text-slate-900 tracking-tight">
            {greeting}, {adminName}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Executive overview of employee leave allocations, attendance, and schedule workflows.
          </p>
        </div>
      </div>

      {/* 1. TOP ROW: 3 BALANCED KPI & TIMEZONE CARDS (Zero Dead Whitespace, Responsive on All Screens) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
        {/* Card 1: Total Employees */}
        <Link
          href="/admin/employees"
          className="lg:col-span-3 md:col-span-6 bg-[#E3F2FD] border border-[#BBDEFB] rounded-lg p-4 sm:p-4.5 shadow-2xs hover:shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600 transition-colors">
              Total Employees
            </span>
            <div className="w-7 h-7 rounded-md bg-white/80 border border-blue-200/70 text-blue-600 flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-medium text-slate-900 tracking-tight">
              {stats.employeeCount} {stats.employeeCount === 1 ? "Employee" : "Employees"}
            </div>
            <p className="text-xs text-slate-600 font-medium mt-1">
              Active employees{stats.managerCount > 0 ? ` • ${stats.managerCount} ${stats.managerCount === 1 ? "Lead" : "Leads"}` : ""}
            </p>
          </div>
        </Link>

        {/* Card 2: Pending Approvals */}
        <Link
          href="/admin/leaves"
          className="lg:col-span-3 md:col-span-6 bg-[#FFF3E0] border border-[#FFE0B2] rounded-lg p-4 sm:p-4.5 shadow-2xs hover:shadow-xs transition-all group flex flex-col justify-between"
          title="Open Leave Requests Hub"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600 transition-colors">
              Pending Approvals
            </span>
            <div className="w-7 h-7 rounded-md bg-white/80 border border-amber-200/70 text-amber-600 flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-medium text-slate-900 tracking-tight">
              {stats.pendingLeaves} In Queue
            </div>
            <p className="text-xs text-slate-600 font-medium mt-1">
              {stats.pendingLeaves > 0 ? `${stats.pendingLeaves} awaiting review` : "All requests reviewed"}
            </p>
          </div>
        </Link>

        {/* Card 3: World Analog Clocks (USA, India, Kenya, Chile, Reunion) */}
        <div className="lg:col-span-6 md:col-span-12 flex flex-col justify-center">
          <WorldAnalogClocks />
        </div>
      </div>

      {/* 2. MIDDLE SECTION: INTERACTIVE MONTHLY LEAVE TRENDS (Left 60%) + LEAVE POLICY UTILIZATION (Right 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: MONTHLY EMPLOYEE LEAVES TAKEN */}
        <div className="lg:col-span-7 h-full">
          <MonthlyEmployeeLeavesCard />
        </div>

        {/* Right 5 Cols: TODAY'S EMPLOYEE LOGINS & PUNCH TIMES */}
        <div className="lg:col-span-5 h-full">
          <TodayAttendanceCard />
        </div>
      </div>

      {/* 3. BOTTOM SECTION: CALENDAR + UPCOMING HOLIDAYS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Col 1: INTERACTIVE MONTH CALENDAR */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4 h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-indigo-600" />
                <span>{monthName}</span>
              </h3>

              {/* Navigation */}
              <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 hover:bg-slate-200/70 text-slate-600 rounded transition-colors cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleTodayJump}
                  className="px-2 py-0.5 text-[11px] font-medium hover:bg-slate-200/70 text-slate-700 rounded transition-colors cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 hover:bg-slate-200/70 text-slate-600 rounded transition-colors cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs pt-1">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <div key={day} className="text-[11px] font-medium text-slate-400 py-1">
                  {day}
                </div>
              ))}

              {/* Empty slots for previous month offset */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="py-1.5 text-slate-300">
                  &nbsp;
                </div>
              ))}

              {/* Current month days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateObj = new Date(year, month, dayNum);
                const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;

                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDateKey;
                const staffLeaves = leavesByDate.get(dateKey) || [];
                const hasLeave = staffLeaves.length > 0;
                const hasHoliday = holidaysByDate.has(dateKey);

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => setSelectedDate(dateObj)}
                    className={`py-1.5 rounded-lg flex flex-col items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 text-white font-medium shadow-2xs"
                        : isToday
                        ? "border border-indigo-600 text-indigo-700 font-medium bg-indigo-50/60"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="text-xs leading-none">{dayNum}</span>
                    {(hasLeave || hasHoliday) && (
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {hasLeave && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? "bg-amber-300" : "bg-amber-500"
                            }`}
                            title="Employee Leave"
                          />
                        )}
                        {hasHoliday && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? "bg-purple-300" : "bg-purple-500"
                            }`}
                            title="Public Holiday"
                          />
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calendar Legend (Simple, Professional, International Standard) */}
          <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 mt-auto px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              <span className="text-[11px] font-medium text-slate-600">Employee Leave</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
              <span className="text-[11px] font-medium text-slate-600">Public Holiday</span>
            </div>
          </div>
        </div>

        {/* Col 2: UPCOMING HOLIDAYS */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4 h-full flex flex-col">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-blue-600" />
              <span>Upcoming Holidays</span>
            </h3>
            <span className="text-xs text-slate-400">Office closed</span>
          </div>

          {(() => {
            const now = new Date();
            now.setHours(0, 0, 0, 0);

            const upcomingList = holidays
              .filter((h) => {
                const raw = h.toDate || h.fromDate || h.date;
                if (!raw) return false;
                return new Date(raw) >= now;
              })
              .sort((a, b) => {
                const da = new Date(a.fromDate || a.date || a.toDate || 0).getTime();
                const db = new Date(b.fromDate || b.date || b.toDate || 0).getTime();
                return da - db;
              });

            const displayHolidays = upcomingList.length > 0 ? upcomingList : holidays;

            if (displayHolidays.length === 0) {
              return (
                <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-slate-400">
                  <CalendarDays className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-medium text-slate-700">No upcoming holidays</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Add holidays in Master → Holidays to display them here.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {displayHolidays.slice(0, 6).map((h: any) => {
                  const rawDate = h.fromDate || h.date || h.toDate;
                  const d = new Date(rawDate);
                  const isValid = !isNaN(d.getTime());
                  const monthShort = isValid ? d.toLocaleDateString("en-US", { month: "short" }).toUpperCase() : "HOL";
                  const dayNum = isValid ? String(d.getDate()).padStart(2, "0") : "--";
                  const weekday = isValid ? d.toLocaleDateString("en-US", { weekday: "short" }) : "";

                  return (
                    <div
                      key={h.id}
                      className="p-3 rounded-md bg-slate-50/90 border border-slate-200/80 flex items-center gap-3 text-xs hover:border-blue-200 hover:bg-slate-50 transition-all"
                    >
                      <div className="w-11 h-11 rounded-md bg-white border border-slate-200 shadow-2xs flex flex-col items-center justify-center shrink-0 overflow-hidden">
                        <div className="w-full bg-blue-600 text-white text-[9px] font-medium text-center py-0.5 tracking-wider">
                          {monthShort}
                        </div>
                        <span className="text-sm font-medium text-slate-900 leading-none pt-0.5 tabular-nums">
                          {dayNum}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-900 truncate text-xs" title={h.name}>
                          {h.name}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {weekday}, {monthShort} {dayNum}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}