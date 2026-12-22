"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LogIn, LogOut, CheckCircle2, Loader2, RotateCcw, Camera } from "lucide-react";
import { resizeImageToDataUrl } from "@/lib/resize-image";

interface TodayStatus {
  id: number;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  workHours: number | null;
}

export default function DashboardPunchCard({
  employeeId,
  employeeName,
  profileImage,
  hideBanner = false,
}: {
  employeeId?: number;
  employeeName?: string;
  profileImage?: string | null;
  hideBanner?: boolean;
}) {
  const [todayStatus, setTodayStatus] = useState<TodayStatus | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profileImage ?? null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchTodayStatus = useCallback(async () => {
    try {
      const d = new Date();
      const res = await fetch(
        `/api/employee/attendance?month=${d.getMonth() + 1}&year=${d.getFullYear()}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setTodayStatus(data.todayStatus || null);
      }
    } catch {
      // Ignore transient fetch errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profileImage !== undefined) {
      setAvatarUrl(profileImage ?? null);
    }
  }, [profileImage]);

  useEffect(() => {
    const syncPhoto = async () => {
      try {
        const res = await fetch("/api/user/profile-photo", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success) setAvatarUrl(data.profileImage ?? null);
      } catch {
        // Ignore transient errors
      }
    };
    window.addEventListener("profile-photo-updated", syncPhoto);
    return () => window.removeEventListener("profile-photo-updated", syncPhoto);
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setUploadingPhoto(true);
      const dataUrl = await resizeImageToDataUrl(file);
      const res = await fetch("/api/user/profile-photo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: dataUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setAvatarUrl(data.profileImage ?? dataUrl);
        showFeedback("Profile photo updated!");
        window.dispatchEvent(new Event("profile-photo-updated"));
      } else {
        showFeedback(data.error || "Failed to update photo", "error");
      }
    } catch (err: any) {
      showFeedback(err?.message || "Could not upload photo", "error");
    } finally {
      setUploadingPhoto(false);
    }
  };

  useEffect(() => {
    fetchTodayStatus();
    const onUpdated = () => fetchTodayStatus();
    window.addEventListener("attendance-updated", onUpdated);
    return () => window.removeEventListener("attendance-updated", onUpdated);
  }, [fetchTodayStatus]);

  useEffect(() => {
    if (!todayStatus?.checkIn || todayStatus?.checkOut) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [todayStatus?.checkIn, todayStatus?.checkOut]);

  const showFeedback = (text: string, type: "success" | "error" = "success") => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handlePunch = async (action: "CHECK_IN" | "CHECK_OUT" | "RESET") => {
    try {
      setPunching(true);
      const res = await fetch("/api/employee/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(data.message || "Attendance updated!");
        await fetchTodayStatus();
        window.dispatchEvent(new Event("attendance-updated"));
      } else {
        showFeedback(data.error || "Failed to punch", "error");
      }
    } catch {
      showFeedback("Network error while punching", "error");
    } finally {
      setPunching(false);
    }
  };

  const getTimerParts = () => {
    if (!todayStatus?.checkIn) return { hrs: "00", min: "00", sec: "00" };
    const start = new Date(todayStatus.checkIn).getTime();
    const end = todayStatus.checkOut ? new Date(todayStatus.checkOut).getTime() : now.getTime();
    const totalSeconds = Math.max(0, Math.floor((end - start) / 1000));
    const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const min = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const sec = String(totalSeconds % 60).padStart(2, "0");
    return { hrs, min, sec };
  };

  const isLateEntry = (() => {
    if (!todayStatus?.checkIn) return false;
    if (todayStatus.status === "LATE") return true;
    const d = new Date(todayStatus.checkIn);
    if (isNaN(d.getTime())) return false;
    const totalMinutes = d.getHours() * 60 + d.getMinutes();
    return totalMinutes > 10 * 60 + 10; // After 10:10 AM grace period
  })();

  const lateMinutes = (() => {
    if (!todayStatus?.checkIn || !isLateEntry) return 0;
    const d = new Date(todayStatus.checkIn);
    if (isNaN(d.getTime())) return 0;
    return Math.max(0, d.getHours() * 60 + d.getMinutes() - (10 * 60 + 10));
  })();

  const formatClock = (iso: string | null) => {
    if (!iso) return "--:--";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const { hrs, min, sec } = getTimerParts();
  const isWorking = Boolean(todayStatus?.checkIn && !todayStatus?.checkOut);
  const isDone = Boolean(todayStatus?.checkIn && todayStatus?.checkOut);

  return (
    <div className={`bg-white rounded-lg border border-slate-200/90 shadow-xs flex flex-col ${hideBanner ? "overflow-visible" : "overflow-hidden h-full"}`}>
      {/* Optional card banner strip (hidden when used under the full-width dashboard banner) */}
      {!hideBanner && (
        <div
          className="h-20 w-full relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #115e59 100%)",
          }}
        />
      )}

      {/* Overlapping Profile Avatar + Info */}
      <div className={`px-6 pb-6 flex flex-col items-center text-center relative z-10 flex-1 ${hideBanner ? "-mt-12" : "-mt-11"}`}>
        {/* Square Rounded Avatar with Upload Button */}
        <div className="relative group">
          <div className="w-[84px] h-[84px] rounded-lg bg-slate-200 border-4 border-white shadow-sm flex items-center justify-center overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={employeeName || "Profile"}
                className="w-full h-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 80 80"
                className="w-16 h-16 text-white"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="40" cy="26" r="14" />
                <ellipse cx="40" cy="60" rx="24" ry="16" />
              </svg>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingPhoto}
            title="Upload profile photo"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-xs flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
          >
            {uploadingPhoto ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Employee Name */}
        <div className="mt-3 text-lg font-medium tracking-tight text-slate-900">
          {employeeName || "Employee"}
        </div>

        {/* Status Indicator */}
        <div className="mt-1.5 flex items-center justify-center gap-2 flex-wrap text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isWorking
                  ? "bg-emerald-500 animate-pulse"
                  : isDone
                  ? "bg-slate-400"
                  : "bg-slate-300"
              }`}
            />
            <span>
              {isWorking
                ? "Clocked in"
                : isDone
                ? "Shift completed"
                : "Not clocked in"}
            </span>
          </span>
          {isLateEntry && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200/80">
              {lateMinutes > 0 ? `Late (${lateMinutes}m)` : "Late"}
            </span>
          )}
        </div>

        {/* Live Timer: [0][0] : [0][0] : [0][0] */}
        <div className="mt-4 w-full">
          <div className="flex items-start justify-center gap-1">
            {[
              { label: "HRS", value: loading ? "--" : hrs, active: false },
              { label: "MIN", value: loading ? "--" : min, active: false },
              { label: "SEC", value: loading ? "--" : sec, active: isWorking },
            ].map((group, groupIdx) => (
              <React.Fragment key={group.label}>
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1">
                    {group.value.slice(0, 2).split("").map((digit, digitIdx) => (
                      <div
                        key={digitIdx}
                        className={`w-8 h-10 rounded-md border flex items-center justify-center text-xl font-medium tabular-nums shadow-2xs ${
                          group.active
                            ? "bg-blue-50 border-blue-200 text-blue-600"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                  <span className="mt-1.5 text-[10px] font-normal uppercase tracking-widest text-slate-400">
                    {group.label}
                  </span>
                </div>
                {groupIdx < 2 && (
                  <span className="h-10 flex items-center text-lg font-medium text-slate-300 select-none">
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Shift Schedule Info */}
        <p className="mt-2.5 text-xs text-slate-400">
          Shift: 10:00 AM – 7:00 PM
        </p>

        {/* Punch Action Area */}
        <div className="mt-3 w-full">
          {!loading && !todayStatus?.checkIn && (
            <button
              type="button"
              onClick={() => handlePunch("CHECK_IN")}
              disabled={punching}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {punching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span>{punching ? "Punching In..." : "Punch In"}</span>
            </button>
          )}

          {!loading && isWorking && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handlePunch("CHECK_OUT")}
                disabled={punching}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-sm font-medium transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                {punching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                <span>{punching ? "Punching Out..." : "Punch Out"}</span>
              </button>
              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
                <span>In at {formatClock(todayStatus?.checkIn || null)}</span>
              </div>
            </div>
          )}

          {!loading && isDone && (
            <div className="space-y-2">
              <div className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Shift Completed</span>
              </div>
              <p className="text-[11px] text-slate-500 tabular-nums">
                In: <span className="text-slate-700 font-medium">{formatClock(todayStatus?.checkIn || null)}</span>
                {" · "}
                Out: <span className="text-slate-700 font-medium">{formatClock(todayStatus?.checkOut || null)}</span>
              </p>
            </div>
          )}

          {loading && (
            <div className="h-10 w-full rounded-xl bg-slate-100 animate-pulse" />
          )}
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`fixed bottom-5 right-5 z-[100] px-4 py-2.5 rounded-md shadow-lg border text-sm font-medium animate-in fade-in slide-in-from-bottom-2 ${
            feedback.type === "success"
              ? "bg-white text-slate-800 border-slate-200"
              : "bg-white text-rose-700 border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
