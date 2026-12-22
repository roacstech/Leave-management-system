"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck, Clock, X } from "lucide-react";

interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data && data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // Ignore network errors gracefully during dev reloads/unmounts
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Poll every 25 seconds for new notifications
    const interval = setInterval(fetchNotifications, 25000);

    // Also listen to custom dashboard refresh events
    const handleRefresh = () => fetchNotifications();
    window.addEventListener("refresh-dashboard", handleRefresh);
    window.addEventListener("refresh-emp-dashboard", handleRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener("refresh-dashboard", handleRefresh);
      window.removeEventListener("refresh-emp-dashboard", handleRefresh);
    };
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.warn("Mark all read error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkOneRead = async (id: number) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.warn("Mark notification read error:", err);
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffSecs = Math.floor((now.getTime() - date.getTime()) / 1000);
      if (diffSecs < 60) return "Just now";
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none flex items-center justify-center cursor-pointer"
        aria-label="Notifications"
        title="View Notifications"
      >
        <div className="relative inline-flex items-center justify-center">
          <Bell className="w-[18px] h-[18px] text-slate-600" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1.5 flex h-3.5 min-w-[14px] px-0.5 items-center justify-center rounded-full bg-rose-600 text-[9px] font-medium text-white leading-none shadow-2xs">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      </button>

      <div
        className={`fixed right-1 top-[64px] pt-1 px-1 pb-4 z-40 overflow-hidden ${
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isOpen}
      >
        <div
          className={`w-80 sm:w-[360px] rounded-lg bg-white border border-slate-200 shadow-xl shadow-slate-900/10 overflow-hidden text-left transition-all duration-300 ease-out ${
            isOpen
              ? "translate-y-0 opacity-100"
              : "-translate-y-[110%] opacity-0"
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-800 uppercase tracking-wider">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100 rounded-sm">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={loading}
                  className="flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="min-h-[340px] max-h-[420px] overflow-y-auto divide-y divide-slate-100 [scrollbar-width:thin]">
            {notifications.length === 0 ? (
              <div className="min-h-[340px] px-6 flex flex-col items-center justify-center text-center text-slate-400">
                <img
                  src="/empty-notification.png"
                  alt="No notifications"
                  className="w-28 h-28 object-contain mb-3"
                />
                <p className="text-sm font-medium text-slate-700">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.isRead && handleMarkOneRead(notif.id)}
                  className={`px-4 py-3.5 transition-colors cursor-pointer text-left hover:bg-slate-50 ${
                    !notif.isRead ? "bg-blue-50/40" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!notif.isRead && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                      )}
                      <h4
                        className={`text-xs truncate ${
                          !notif.isRead ? "font-medium text-slate-900" : "font-normal text-slate-700"
                        }`}
                      >
                        {notif.title}
                      </h4>
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 whitespace-nowrap">
                      <Clock className="w-3 h-3" />
                      {formatTimeAgo(notif.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1 leading-relaxed pl-3.5">
                    {notif.message}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 bg-slate-50/90 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              Showing latest {notifications.length} alert{notifications.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
