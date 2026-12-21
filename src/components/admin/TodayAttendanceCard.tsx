"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Clock3, RefreshCw, ChevronRight } from "lucide-react";

interface AttendanceEntry {
  id: number;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    team?: { id: number; name: string } | null;
  };
}

export default function TodayAttendanceCard() {
  const [records, setRecords] = useState<AttendanceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchToday = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const d = new Date();
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const res = await fetch(`/api/admin/attendance?date=${dateStr}&limit=50`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setRecords(data.attendances || []);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchToday();
    const interval = setInterval(() => fetchToday(), 30000);
    return () => clearInterval(interval);
  }, [fetchToday]);

  const formatTime = (iso: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const calcDuration = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn) return "—";
    const start = new Date(checkIn).getTime();
    const end = checkOut ? new Date(checkOut).getTime() : Date.now();
    const diffMs = Math.max(0, end - start);
    const totalMins = Math.floor(diffMs / 60000);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}h ${m}m`;
  };

  const checkedInCount = records.filter((r) => r.checkIn).length;
  const activeWorkingCount = records.filter((r) => r.checkIn && !r.checkOut).length;

  return (
    <div className="bg-white border border-slate-200/90 rounded-md p-5 shadow-2xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
            <Clock3 className="w-4 h-4 text-blue-600" />
            <span>Today&apos;s Employee Logins</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live punch-in, punch-out times and worked hours.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fetchToday(true)}
            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/admin/attendance"
            className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Structured Table */}
      <div className="flex-1 my-3 overflow-x-auto overflow-y-auto max-h-[260px] [scrollbar-width:thin]">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading today&apos;s logins...
          </div>
        ) : records.length === 0 ? (
          <div className="py-12 text-center">
            <Clock3 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-700">No employee punches yet today</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Employee punch-in and punch-out logs will appear here.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs min-w-[380px]">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Employee</th>
                <th className="py-2 px-2">In</th>
                <th className="py-2 px-2">Out</th>
                <th className="py-2 px-2">Hours</th>
                <th className="py-2 pl-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => {
                const isWorking = Boolean(rec.checkIn && !rec.checkOut);
                const isLate = rec.status === "LATE";

                return (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Employee */}
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200/80 text-slate-700 flex items-center justify-center text-[11px] font-medium shrink-0">
                          {rec.user.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">
                            {rec.user.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate capitalize">
                            {rec.user.team?.name || "General"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Punch In */}
                    <td className="py-2.5 px-2 text-slate-700 whitespace-nowrap tabular-nums">
                      {formatTime(rec.checkIn)}
                    </td>

                    {/* Punch Out */}
                    <td className="py-2.5 px-2 whitespace-nowrap tabular-nums">
                      {rec.checkOut ? (
                        <span className="text-slate-700">{formatTime(rec.checkOut)}</span>
                      ) : isWorking ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    {/* Duration */}
                    <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap tabular-nums">
                      {calcDuration(rec.checkIn, rec.checkOut)}
                    </td>

                    {/* Status */}
                    <td className="py-2.5 pl-2 text-right">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-medium border ${
                          isLate
                            ? "bg-amber-50/80 text-amber-700 border-amber-200/80"
                            : isWorking
                            ? "bg-emerald-50/80 text-emerald-700 border-emerald-200/80"
                            : "bg-slate-100 text-slate-600 border-slate-200/80"
                        }`}
                      >
                        {isLate ? "Late" : isWorking ? "Online" : "Done"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Summary */}
      <div className="px-3.5 py-2.5 rounded-md bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Checked In Today: <span className="font-medium text-slate-900 tabular-nums">{checkedInCount}</span>
        </span>
        <span className="text-slate-500">
          Currently Active: <span className="font-medium text-emerald-700 tabular-nums">{activeWorkingCount}</span>
        </span>
      </div>
    </div>
  );
}
