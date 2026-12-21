"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarCheck2,
  FileSpreadsheet,
  CalendarDays,
  Bell,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Layers,
  ChevronDown,
} from "lucide-react";
import { getSession } from "next-auth/react";

interface AdminSidebarProps {
  pendingCount?: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({
  pendingCount = 0,
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);
  const [liveCount, setLiveCount] = useState(pendingCount);
  const [userName, setUserName] = useState("Admin User");
  const [userRole, setUserRole] = useState("Administrator");
  const [userInitial, setUserInitial] = useState("A");
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getSession().then((session) => {
      if (session?.user?.name) {
        setUserName(session.user.name);
        setUserInitial(session.user.name.charAt(0).toUpperCase());
      }
      if (session?.user?.role) {
        setUserRole(session.user.role === "ADMIN" ? "Administrator" : session.user.role);
      }
    });
  }, []);

  useEffect(() => {
    fetch("/api/admin/leaves?limit=1")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.summary) {
          setLiveCount(data.summary.actionable ?? (data.summary.pending + data.summary.escalated));
        }
      })
      .catch(() => {});
  }, [pathname]);

  const effectiveCount = pendingCount > 0 ? pendingCount : liveCount;

  const navItems = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: "Leave Requests",
      href: "/admin/leaves",
      icon: CalendarCheck2,
      badge: effectiveCount > 0 ? `${effectiveCount}` : null,
    },
    {
      name: "Master",
      icon: Layers,
      badge: null,
      subItems: [
        { name: "Departments", href: "/admin/departments" },
        { name: "Roles", href: "/admin/roles" },
        { name: "Employees", href: "/admin/employees" },
        { name: "Leave Types", href: "/admin/leave-types" },
        { name: "Holidays", href: "/admin/holidays" },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 flex flex-col h-screen ${isMinimized ? 'w-20' : 'w-64'} shrink-0 bg-[#013F7C] text-white border-r border-white/10 transition-all duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className={`h-[64px] shrink-0 border-b border-slate-200/80 bg-white flex items-center ${isMinimized ? 'flex-col justify-center gap-1 px-2' : 'justify-between px-4'}`}>
          {isMinimized ? (
            <>
              <img src="/title_logo.png" alt="ROACS Logo" className="h-8 w-8 object-contain shrink-0" />
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="hidden lg:flex p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors shrink-0 cursor-pointer"
                title="Expand sidebar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <img src="/logo.png" alt="ROACS" className="h-9 w-auto object-contain" />
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="hidden lg:flex p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors shrink-0 cursor-pointer"
                title="Collapse sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin">
          {!isMinimized && (
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-white/90 whitespace-nowrap">
              Navigation
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            
            if (item.subItems) {
              const isAnyChildActive = item.subItems.some(sub => pathname?.startsWith(sub.href));
              const isOpen = openMenus[item.name] !== undefined ? openMenus[item.name] : isAnyChildActive;

              return (
                <div key={item.name} className="space-y-1">
                  <button
                    onClick={() => {
                      if (isMinimized) setIsMinimized(false);
                      setOpenMenus(prev => ({ ...prev, [item.name]: !isOpen }));
                    }}
                    className={`w-full group flex items-center ${isMinimized ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-md text-[15px] font-medium transition-colors duration-150 cursor-pointer ${
                      isAnyChildActive
                        ? "bg-white/15 text-white"
                        : "text-white/75 hover:text-white hover:bg-white/10"
                    }`}
                    title={isMinimized ? item.name : undefined}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-[18px] h-[18px] transition-colors ${
                          isAnyChildActive ? "text-white" : "text-white/70 group-hover:text-white"
                        }`}
                      />
                      {!isMinimized && <span>{item.name}</span>}
                    </div>
                    {!isMinimized && (
                      <ChevronDown className={`w-4 h-4 text-white/70 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {!isMinimized && isOpen && (
                    <div className="pl-9 pr-2 space-y-1 mt-1">
                      {item.subItems.map((sub) => {
                        const isSubActive = pathname?.startsWith(sub.href);
                        return (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={onCloseMobile}
                            className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                              isSubActive
                                ? "bg-white/20 text-white"
                                : "text-white/70 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            const isActive =
              item.href === "/admin/my-leave"
                ? pathname === "/admin/my-leave" || pathname === "/admin/my-leaves"
                : item.href === "/admin/dashboard"
                ? pathname === "/admin/dashboard"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onCloseMobile}
                className={`group flex items-center ${isMinimized ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-md text-[15px] font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "text-white/75 hover:text-white hover:bg-white/10"
                }`}
                title={isMinimized ? item.name : undefined}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] transition-colors ${
                      isActive ? "text-white" : "text-white/70 group-hover:text-white"
                    }`}
                  />
                  {!isMinimized && <span>{item.name}</span>}
                </div>

                {!isMinimized && item.badge && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm transition-colors ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "bg-white/15 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}