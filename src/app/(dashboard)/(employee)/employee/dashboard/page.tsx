"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CalendarCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Briefcase,
  CalendarDays,
  ChevronRight,
  ChevronLeft,
  CalendarRange,
  PartyPopper,
  X,
  User,
  Building2,
  Mail,
  ShieldCheck,
  FileText,
  Clock3,
  Check,
  HelpCircle,
  Users,
  UserCheck,
  Palmtree,
  Coffee,
  HeartPulse,
} from "lucide-react";
import ApplyLeaveDrawer, { LeaveTypeOption } from "@/components/leave/ApplyLeaveDrawer";
import LeaveTimelineModal from "@/components/leave/LeaveTimelineModal";
import DashboardPunchCard from "@/components/employee/DashboardPunchCard";

interface LeaveBalance {
  id: number;
  total: number;
  used: number;
  remaining: number;
  leaveType: {
    id: number;
    name: string;
    code: string;
    isPaid: boolean;
    requiresAttachment?: boolean;
  };
}

interface LeaveRequest {
  id: number;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: "APPROVED" | "PENDING_TL" | "PENDING_ADMIN" | "REJECTED" | "CANCELLED";
  leaveType: {
    id: number;
    name: string;
    code: string;
  };
}

interface Holiday {
  id: number;
  name?: string;
  title?: string;
  fromDate?: string;
  toDate?: string;
  date?: string;
  description?: string | null;
}

interface TeamMemberOnLeave {
  id: number;
  startDate: string;
  endDate: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  leaveType: {
    name: string;
    code: string;
  };
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function EmployeeDashboardPage() {
  const today = new Date();

  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState<any>(null);
  const [summary, setSummary] = useState({
    totalDays: 0,
    usedDays: 0,
    remainingDays: 0,
    pendingCount: 0,
    approvedCount: 0,
  });
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [recentRequests, setRecentRequests] = useState<LeaveRequest[]>([]);
  const [upcomingHolidays, setUpcomingHolidays] = useState<Holiday[]>([]);
  const [teamOnLeave, setTeamOnLeave] = useState<TeamMemberOnLeave[]>([]);
  const [teamMembersCount, setTeamMembersCount] = useState<number>(1);

  // Calendar states
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth() + 1);
  const [calLeaves, setCalLeaves] = useState<any[]>([]);
  const [calHolidays, setCalHolidays] = useState<Holiday[]>([]);
  const [selectedCalDate, setSelectedCalDate] = useState<Date | null>(null);
  const [selectedDayModal, setSelectedDayModal] = useState<{
    date: Date;
    leaves: any[];
    holiday: Holiday | null;
  } | null>(null);

  // Modals
  const [isApplyDrawerOpen, setIsApplyDrawerOpen] = useState(false);
  const [timelineRecord, setTimelineRecord] = useState<any | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employee/dashboard");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setEmployee(data.employee);
          setSummary(data.summary || {});
          setBalances(data.leaveBalances || []);
          setRecentRequests(data.recentRequests || []);
          setUpcomingHolidays(data.upcomingHolidays || []);
          setTeamOnLeave(data.teamOnLeave || []);
          setTeamMembersCount(data.teamMembersCount || 1);
        }
      }
    } catch (err) {
      console.error("Failed to load employee dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCalendarData = useCallback(async (m: number, y: number) => {
    try {
      const res = await fetch(`/api/employee/calendar?month=${m}&year=${y}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCalLeaves(data.leaves || []);
          setCalHolidays(data.holidays || []);
        }
      }
    } catch (err) {
      console.error("Failed to load embedded calendar data:", err);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    fetchCalendarData(calMonth, calYear);
  }, [calMonth, calYear, fetchCalendarData]);

  const prevMonth = () => {
    if (calMonth === 1) {
      setCalMonth(12);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
    setSelectedCalDate(null);
  };

  const nextMonth = () => {
    if (calMonth === 12) {
      setCalMonth(1);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
    setSelectedCalDate(null);
  };

  const goToToday = () => {
    setCalMonth(today.getMonth() + 1);
    setCalYear(today.getFullYear());
    setSelectedCalDate(today);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return isNaN(d.getTime())
      ? "-"
      : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, "-");
  };

  const getDaysCount = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, diff);
  };

  const leaveTypeOptions: LeaveTypeOption[] = balances.map((b) => ({
    id: b.leaveType.id,
    name: b.leaveType.name,
    code: b.leaveType.code,
    balance: b.remaining,
    availed: b.used,
    requiresAttachment: Boolean(b.leaveType.requiresAttachment),
  }));

  const getLeavesForDate = (dateObj: Date) => {
    const time = dateObj.getTime();
    return calLeaves.filter((leave) => {
      const s = new Date(leave.startDate);
      s.setHours(0, 0, 0, 0);
      const e = new Date(leave.endDate);
      e.setHours(23, 59, 59, 999);
      return time >= s.getTime() && time <= e.getTime();
    });
  };

  const getHolidayForDate = (dateObj: Date) => {
    const time = dateObj.getTime();
    return calHolidays.find((h) => {
      if (h.fromDate && h.toDate) {
        const s = new Date(h.fromDate);
        s.setHours(0, 0, 0, 0);
        const e = new Date(h.toDate);
        e.setHours(23, 59, 59, 999);
        return time >= s.getTime() && time <= e.getTime();
      }
      if (h.date) {
        const hd = new Date(h.date);
        return (
          hd.getFullYear() === dateObj.getFullYear() &&
          hd.getMonth() === dateObj.getMonth() &&
          hd.getDate() === dateObj.getDate()
        );
      }
      return false;
    }) || null;
  };

  const firstDayOfMonth = new Date(calYear, calMonth - 1, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth - 1, 0).getDate();

  const daysCells: Array<{
    dateObj: Date;
    dayNum: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    isWeekend: boolean;
    leaves: any[];
    holiday: Holiday | null;
  }> = [];

  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const dateObj = new Date(calYear, calMonth - 2, dayNum, 0, 0, 0, 0);
    daysCells.push({
      dateObj,
      dayNum,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: dateObj.getDay() === 0 || dateObj.getDay() === 6,
      leaves: [],
      holiday: null,
    });
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dateObj = new Date(calYear, calMonth - 1, dayNum, 0, 0, 0, 0);
    const isDateToday =
      today.getFullYear() === calYear &&
      today.getMonth() + 1 === calMonth &&
      today.getDate() === dayNum;
    const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

    daysCells.push({
      dateObj,
      dayNum,
      isCurrentMonth: true,
      isToday: isDateToday,
      isWeekend,
      leaves: getLeavesForDate(dateObj),
      holiday: getHolidayForDate(dateObj),
    });
  }

  const remainingCells = (7 - (daysCells.length % 7)) % 7;
  for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
    const dateObj = new Date(calYear, calMonth, dayNum, 0, 0, 0, 0);
    daysCells.push({
      dateObj,
      dayNum,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: dateObj.getDay() === 0 || dateObj.getDay() === 6,
      leaves: [],
      holiday: null,
    });
  }

  const [activeTab, setActiveTab] = useState<"overview" | "leave" | "shift" | "calendar" | "holidays">("overview");
  const nextHoliday = upcomingHolidays[0] || null;
  const [greeting, setGreeting] = useState("Hello");
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else if (hour >= 17 && hour < 21) setGreeting("Good evening");
    else setGreeting("Good night");

    setTodayLabel(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  return (
    <div className="animate-in fade-in duration-300 pb-16 lg:pb-0 lg:h-full lg:flex lg:flex-col lg:overflow-hidden">
      {/* 1. FULL-WIDTH LEAVES BANNER (Flush top, left & right) */}
      <div
        className="w-full h-36 sm:h-40 shrink-0 bg-cover bg-center relative"
        style={{ backgroundImage: 'url("/dashboard-banner.jpg")' }}
      >
        <div className="absolute inset-0 bg-slate-900/15" />
      </div>

      {/* 2. OVERLAPPING PROFILE CARD + FLOATING TAB BAR */}
      <div className="relative z-10 -mt-14 px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-5 items-stretch lg:flex-1 lg:min-h-0">
        {/* LEFT COLUMN: Profile Avatar + Punch In/Out Timer Card (Fixed on desktop) */}
        <div className="w-full lg:w-[290px] xl:w-[310px] shrink-0 self-start">
          <DashboardPunchCard
            employeeId={employee?.id}
            employeeName={employee?.name}
            hideBanner
          />
        </div>

        {/* RIGHT COLUMN: Fixed Floating Tab Bar + Independently Scrollable Content */}
        <div className="flex-1 min-w-0 flex flex-col lg:mt-6 lg:min-h-0 lg:overflow-hidden">
          {/* Floating Horizontal White Tab Bar */}
          <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs px-4 flex items-center justify-between gap-4 overflow-x-auto shrink-0 mb-5">
            <nav className="flex items-center gap-1 sm:gap-2 min-w-max">
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "leave", label: "Leave" },
                  { id: "shift", label: "Shift" },
                  { id: "calendar", label: "Calendar" },
                  { id: "holidays", label: "Holidays" },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? "border-blue-600 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setIsApplyDrawerOpen(true)}
              className="hidden sm:inline-flex shrink-0 items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Apply Leave</span>
            </button>
          </div>

          {/* Scrollable Right Content Panel */}
          <div className="space-y-5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1 lg:pb-8 [scrollbar-width:thin]">
          {/* Greeting & Date Strip (shown on Overview) */}
          {activeTab === "overview" && (
            <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                {todayLabel && (
                  <p className="text-sm font-normal text-slate-500">{todayLabel}</p>
                )}
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
                    {greeting}, {employee?.name || "Employee"}
                  </h1>
                  <span className="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/80 tabular-nums">
                    EMP-{String(employee?.id || 1).padStart(4, "0")}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-emerald-50/70 text-emerald-700 border border-emerald-200/70 inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>
                <p className="text-sm text-slate-500 flex flex-wrap items-center gap-2">
                  <span>Department: <span className="text-slate-700 font-medium">{employee?.teamName || "General"}</span></span>
                  <span className="text-slate-300">&bull;</span>
                  <span>Reporting Officer: <span className="text-slate-700 font-medium">{employee?.teamLead?.name || "Admin"}</span></span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsApplyDrawerOpen(true)}
                className="sm:hidden shrink-0 self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Apply Leave</span>
              </button>
            </div>
          )}

          {/* KPI Strip (shown on Overview & Leave) */}
          {(activeTab === "overview" || activeTab === "leave") && (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {/* Total Available Quota */}
              <div className="bg-white px-5 py-4 rounded-lg border border-slate-200/90 shadow-xs flex flex-col justify-center">
                <div className="text-xs font-normal text-slate-500 flex items-center justify-between">
                  <span>Available Quota</span>
                  <CalendarCheck className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-3xl font-medium text-slate-900 tabular-nums">
                  {loading ? "--" : `${summary.remainingDays}`}
                  <span className="ml-1.5 text-sm font-normal text-slate-400">days</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">Remaining leave balance</div>
              </div>

              {/* Total Leaves Used */}
              <div className="bg-white px-5 py-4 rounded-lg border border-slate-200/90 shadow-xs flex flex-col justify-center">
                <div className="text-xs font-normal text-slate-500 flex items-center justify-between">
                  <span>Leaves Taken (2026)</span>
                  <CalendarDays className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-3xl font-medium text-slate-900 tabular-nums">
                  {loading ? "--" : `${summary.usedDays}`}
                  <span className="ml-1.5 text-sm font-normal text-slate-400">days</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">Approved this year</div>
              </div>

              {/* In Review Approvals */}
              <div className="bg-white px-5 py-4 rounded-lg border border-slate-200/90 shadow-xs flex flex-col justify-center">
                <div className="text-xs font-normal text-slate-500 flex items-center justify-between">
                  <span>Pending Requests</span>
                  <Clock3 className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-3xl font-medium text-slate-900 tabular-nums">
                  {loading ? "--" : `${summary.pendingCount}`}
                  <span className="ml-1.5 text-sm font-normal text-slate-400">in review</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">Awaiting approval</div>
              </div>

              {/* Upcoming Public Holiday */}
              <div className="bg-white px-5 py-4 rounded-lg border border-slate-200/90 shadow-xs flex flex-col justify-center">
                <div className="text-xs font-normal text-slate-500 flex items-center justify-between">
                  <span>Next Public Holiday</span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-base font-medium text-slate-900 truncate">
                  {nextHoliday ? (nextHoliday.title || nextHoliday.name) : "No upcoming holidays"}
                </div>
                <div className="mt-1 text-xs text-slate-400 tabular-nums">
                  {nextHoliday
                    ? new Date(nextHoliday.fromDate || nextHoliday.date || "").toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" })
                    : "Office open"}
                </div>
              </div>
            </div>
          )}

          {/* Recent Leave Requests (Overview & Leave) */}
          {(activeTab === "overview" || activeTab === "leave") && (
            <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <h3 className="text-base font-medium text-slate-900">Recent Leave Requests</h3>
                </div>
                <Link
                  href="/employee/my-leaves"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-0.5 cursor-pointer"
                >
                  <span>View all</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {recentRequests.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-sm">
                  No leave applications submitted recently.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentRequests.slice(0, 5).map((req) => {
                    const days = getDaysCount(req.startDate, req.endDate);
                    const isApproved = req.status === "APPROVED";
                    const isRejected = req.status === "REJECTED";

                    return (
                      <div
                        key={req.id}
                        className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm hover:bg-slate-50/60 -mx-2 px-2 rounded-md transition-colors"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{req.leaveType.name}</span>
                            <span className="text-xs text-slate-400 tabular-nums">
                              {days} {days === 1 ? "day" : "days"}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums truncate">
                            {formatDate(req.startDate)} &ndash; {formatDate(req.endDate)}
                            {req.reason && <span className="ml-2 text-slate-400">&middot; {req.reason}</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-sm text-[11px] font-medium border ${
                              isApproved
                                ? "bg-emerald-50/70 text-emerald-700 border-emerald-200/70"
                                : isRejected
                                ? "bg-rose-50/70 text-rose-700 border-rose-200/70"
                                : "bg-slate-100 text-slate-600 border-slate-200/80"
                            }`}
                          >
                            {isApproved ? "Approved" : isRejected ? "Rejected" : "In Review"}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setTimelineRecord({
                                id: req.id,
                                leaveTypeName: req.leaveType.name,
                                startDate: formatDate(req.startDate),
                                endDate: formatDate(req.endDate),
                                days,
                                status: isApproved ? "Approved" : isRejected ? "Rejected" : "In Review",
                                reason: req.reason || undefined,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-blue-700 hover:bg-blue-50/70 rounded-md border border-slate-200/80 transition-colors cursor-pointer"
                          >
                            Timeline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Workstation & Shift Schedule (Overview & Shift) */}
          {(activeTab === "overview" || activeTab === "shift") && (
            <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <h3 className="text-base font-medium text-slate-900">Workstation &amp; Shift Schedule</h3>
                </div>
                <span className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-sm border border-slate-200/80">
                  ROACS Standard
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-md bg-slate-50/80 border border-slate-100 space-y-1">
                  <span className="text-[11px] font-normal uppercase tracking-wider text-slate-400 block">
                    Working Hours &amp; Shift
                  </span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    10:00 AM &ndash; 07:00 PM (Mon&ndash;Fri)
                  </span>
                  <p className="text-xs text-slate-400">9 Hours standard duty</p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50/80 border border-slate-100 space-y-1">
                  <span className="text-[11px] font-normal uppercase tracking-wider text-slate-400 block">
                    Reporting Officer / TL
                  </span>
                  <span className="font-medium text-slate-900">
                    {employee?.teamLead?.name || "Admin"}
                  </span>
                  <p className="text-xs text-slate-400 truncate">{employee?.teamLead?.email || "—"}</p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50/80 border border-slate-100 space-y-1">
                  <span className="text-[11px] font-normal uppercase tracking-wider text-slate-400 block">
                    Official Email
                  </span>
                  <span className="font-medium text-slate-900 truncate block">
                    {employee?.email || "—"}
                  </span>
                  <p className="text-xs text-slate-400">Primary account address</p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50/80 border border-slate-100 space-y-1">
                  <span className="text-[11px] font-normal uppercase tracking-wider text-slate-400 block">
                    Work Location
                  </span>
                  <span className="font-medium text-slate-900">
                    Kovilpalayam, Coimbatore
                  </span>
                  <p className="text-xs text-slate-400">
                    {employee?.teamName ? `ROACS Office · ${employee.teamName}` : "ROACS Office"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Calendar & Holidays Row (Overview, Calendar, Holidays) */}
          {(activeTab === "overview" || activeTab === "calendar" || activeTab === "holidays") && (
            <div className={`grid grid-cols-1 ${activeTab === "overview" ? "xl:grid-cols-2" : ""} gap-5`}>
              {(activeTab === "overview" || activeTab === "calendar") && (
                <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-base font-medium text-slate-900">
                      {MONTH_NAMES[calMonth - 1]} {calYear}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevMonth}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
                        title="Previous Month"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goToToday}
                        className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 border border-slate-200/80 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={nextMonth}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
                        title="Next Month"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 text-center text-xs font-medium uppercase tracking-wider text-slate-400">
                    {WEEK_DAYS.map((d) => (
                      <div key={d} className="py-1">{d.charAt(0)}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {daysCells.map((cell, idx) => {
                      const isSelected =
                        selectedCalDate &&
                        selectedCalDate.getFullYear() === cell.dateObj.getFullYear() &&
                        selectedCalDate.getMonth() === cell.dateObj.getMonth() &&
                        selectedCalDate.getDate() === cell.dateObj.getDate();

                      const hasHoliday = Boolean(cell.holiday);
                      const hasLeave = cell.leaves.length > 0;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (cell.isCurrentMonth) {
                              setSelectedCalDate(isSelected ? null : cell.dateObj);
                              if (hasHoliday || hasLeave) {
                                setSelectedDayModal({
                                  date: cell.dateObj,
                                  leaves: cell.leaves,
                                  holiday: cell.holiday,
                                });
                              }
                            }
                          }}
                          disabled={!cell.isCurrentMonth}
                          className={`h-9 rounded-md flex flex-col items-center justify-center relative transition-colors text-sm tabular-nums cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white font-medium"
                              : cell.isToday
                              ? "border border-blue-600/60 text-blue-700 bg-blue-50/60 font-medium"
                              : !cell.isCurrentMonth
                              ? "text-slate-300 opacity-40 cursor-not-allowed"
                              : cell.isWeekend
                              ? "text-slate-400 hover:bg-slate-50"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span>{cell.dayNum}</span>

                          {(hasHoliday || hasLeave) && (
                            <div className="flex items-center gap-0.5 absolute bottom-1">
                              {hasHoliday && (
                                <span
                                  className={`w-1 h-1 rounded-full ${
                                    isSelected ? "bg-white" : "bg-amber-500"
                                  }`}
                                />
                              )}
                              {hasLeave && (
                                <span
                                  className={`w-1 h-1 rounded-full ${
                                    isSelected ? "bg-blue-200" : "bg-blue-600"
                                  }`}
                                />
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center gap-5 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span>Public Holiday</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                      <span>My Leave</span>
                    </div>
                  </div>
                </div>
              )}

              {(activeTab === "overview" || activeTab === "holidays") && (
                <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs p-5 space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <CalendarRange className="w-4 h-4 text-slate-400" />
                      <h3 className="text-base font-medium text-slate-900">
                        Upcoming Holidays
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400">Office closed</span>
                  </div>

                  {upcomingHolidays.length === 0 ? (
                    <div className="py-6 text-center text-sm text-slate-400">
                      No upcoming public holidays listed.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {upcomingHolidays.slice(0, activeTab === "holidays" ? 10 : 4).map((h) => {
                        const hDate = new Date(h.fromDate || h.date || "");
                        const monthShort = !isNaN(hDate.getTime())
                          ? hDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase()
                          : "HOL";
                        const dayNum = !isNaN(hDate.getTime()) ? hDate.getDate() : "-";
                        const weekday = !isNaN(hDate.getTime())
                          ? hDate.toLocaleDateString("en-US", { weekday: "short" })
                          : "";

                        return (
                          <div
                            key={h.id}
                            className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-1"
                          >
                            <div className="w-11 h-11 rounded-md bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center text-center shrink-0">
                              <span className="text-[10px] font-medium text-slate-400 leading-none">{monthShort}</span>
                              <span className="text-base font-medium text-slate-900 leading-tight mt-0.5 tabular-nums">{dayNum}</span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-slate-900 truncate">
                                {h.title || h.name}
                              </div>
                              <div className="text-xs text-slate-400">
                                {weekday} &middot; Public Holiday
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Day Details Inspector Modal */}
      {selectedDayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-sm w-full overflow-hidden text-sm">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/75">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-md bg-blue-600 text-white flex items-center justify-center font-medium text-sm tabular-nums">
                  {selectedDayModal.date.getDate()}
                </div>
                <div>
                  <h3 className="font-medium text-slate-900">
                    {selectedDayModal.date.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </h3>
                  <p className="text-xs text-slate-400">Schedule details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDayModal(null)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {selectedDayModal.holiday && (
                <div className="p-3 bg-slate-50 rounded-md border border-slate-200/80 text-slate-800 space-y-1">
                  <div className="font-medium text-sm">
                    {selectedDayModal.holiday.title || selectedDayModal.holiday.name}
                  </div>
                  <div className="text-xs text-slate-500">Official Public Holiday</div>
                </div>
              )}

              {selectedDayModal.leaves.map((l) => (
                <div key={l.id} className="p-3 bg-blue-50/60 rounded-md border border-blue-200/70 text-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{l.leaveType.name}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-white text-blue-700 border border-blue-200/70">
                      {l.status}
                    </span>
                  </div>
                  {l.reason && (
                    <p className="text-xs text-slate-600">{l.reason}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50/60 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDayModal(null)}
                className="px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave Drawer */}
      <ApplyLeaveDrawer
        isOpen={isApplyDrawerOpen}
        onClose={() => setIsApplyDrawerOpen(false)}
        leaveTypes={leaveTypeOptions}
        onSuccess={() => {
          setIsApplyDrawerOpen(false);
          fetchDashboardData();
          fetchCalendarData(calMonth, calYear);
        }}
      />

      {/* Leave Timeline Modal */}
      <LeaveTimelineModal
        isOpen={Boolean(timelineRecord)}
        onClose={() => setTimelineRecord(null)}
        leaveDetails={timelineRecord}
      />
    </div>
  );
}