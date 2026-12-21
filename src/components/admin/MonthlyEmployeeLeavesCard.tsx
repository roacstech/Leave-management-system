"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, ChevronRight as ArrowIcon } from "lucide-react";

interface LeaveItem {
  id: number;
  startDate: string;
  endDate: string;
  status: string;
  user?: {
    id: number;
    name: string;
    email?: string;
    team?: { id: number; name: string } | null;
  } | null;
  leaveType?: {
    id: number;
    name: string;
    code?: string;
  } | null;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getOverlapDays(startStr: string, endStr: string, monthStart: Date, monthEnd: Date) {
  const s = new Date(startStr);
  const e = new Date(endStr);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  const rangeStart = s > monthStart ? s : monthStart;
  const rangeEnd = e < monthEnd ? e : monthEnd;
  if (rangeEnd < rangeStart) return 0;
  return Math.floor((rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

export default function MonthlyEmployeeLeavesCard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [year, setYear] = useState(now.getFullYear());
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/leaves?limit=500", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        const list = data.leaves || data.requests || data.data || [];
        setLeaves(Array.isArray(list) ? list : []);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const summaryRows = useMemo(() => {
    const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
    const monthEnd = new Date(year, month + 1, 0, 0, 0, 0, 0);

    const map = new Map<
      number,
      {
        userId: number;
        name: string;
        department: string;
        totalDays: number;
        requestsCount: number;
        byType: Record<string, number>;
      }
    >();

    for (const leave of leaves) {
      if (leave.status !== "APPROVED") continue;
      if (!leave.user?.id) continue;

      const days = getOverlapDays(leave.startDate, leave.endDate, monthStart, monthEnd);
      if (days <= 0) continue;

      const existing = map.get(leave.user.id) || {
        userId: leave.user.id,
        name: leave.user.name,
        department: leave.user.team?.name || "General",
        totalDays: 0,
        requestsCount: 0,
        byType: {},
      };

      existing.totalDays += days;
      existing.requestsCount += 1;
      const typeLabel = leave.leaveType?.name || "Leave";
      existing.byType[typeLabel] = (existing.byType[typeLabel] || 0) + days;
      map.set(leave.user.id, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.totalDays - a.totalDays);
  }, [leaves, month, year]);

  const totalLeaveDays = summaryRows.reduce((sum, r) => sum + r.totalDays, 0);

  return (
    <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-medium text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-blue-600" />
            <span>Monthly Employee Leaves Taken</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Approved leave days taken by each employee for the selected month.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={prevMonth}
            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-800 min-w-[120px] text-center">
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table / List */}
      <div className="flex-1 my-3 overflow-y-auto max-h-[260px] pr-1 [scrollbar-width:thin]">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading monthly leaves...
          </div>
        ) : summaryRows.length === 0 ? (
          <div className="py-12 text-center">
            <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-700">
              No leaves taken in {MONTH_NAMES[month]} {year}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Use the arrows above to inspect other months.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Employee</th>
                <th className="py-2 px-3">Breakdown</th>
                <th className="py-2 px-3 text-center">Requests</th>
                <th className="py-2 pl-3 text-right">Days Taken</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaryRows.map((row) => (
                <tr key={row.userId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-3">
                    <div className="font-medium text-slate-900">{row.name}</div>
                    <div className="text-[11px] text-slate-400">{row.department}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(row.byType).map(([type, days]) => (
                        <span
                          key={type}
                          className="px-1.5 py-0.5 rounded-sm bg-slate-100 border border-slate-200/70 text-[10px] text-slate-600 tabular-nums"
                        >
                          {type}: {days}d
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center text-slate-600 tabular-nums">
                    {row.requestsCount}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <span className="inline-flex px-2 py-0.5 rounded-sm bg-blue-50 border border-blue-200/70 text-blue-700 font-medium tabular-nums">
                      {row.totalDays} {row.totalDays === 1 ? "day" : "days"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Summary */}
      <div className="px-3.5 py-2.5 rounded-md bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs gap-3 flex-wrap">
        <div className="flex items-center gap-4 text-slate-500">
          <span>
            Employees: <span className="font-medium text-slate-900 tabular-nums">{summaryRows.length}</span>
          </span>
          <span>
            Total Days: <span className="font-medium text-slate-900 tabular-nums">{totalLeaveDays}</span>
          </span>
        </div>
        <Link
          href="/admin/leaves"
          className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          <span>Manage leaves</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
