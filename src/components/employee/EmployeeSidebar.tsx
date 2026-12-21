"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck2,
  PieChart,
  CalendarDays,
  Clock3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getSession } from "next-auth/react";

interface EmployeeSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function EmployeeSidebar({
  mobileOpen = false,
  onCloseMobile,
}: EmployeeSidebarProps) {
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);

  const [userName, setUserName] = useState("Employee");
  const [userInitials, setUserInitials] = useState("EM");
  const [empId, setEmpId] = useState("EMP-0000");

  useEffect(() => {
    getSession().then((session) => {
      if (session?.user?.name) {
        setUserName(session.user.name);
        setUserInitials(session.user.name.substring(0, 2).toUpperCase());
      }
      if (session?.user?.id) {
        setEmpId(`EMP-${String(session.user.id).padStart(4, "0")}`);
      }
    });
  }, []);

  const navItems = [
    {
      name: "Dashboard",
      href: "/employee/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Leaves",
      href: "/employee/my-leaves",
      icon: CalendarCheck2,
    },
    {
      name: "Holidays",
      href: "/employee/holidays",
      icon: CalendarDays,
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

        {/* Menu Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin">
          {!isMinimized && (
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-white/90 whitespace-nowrap">
              Employee Workspace
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/employee/dashboard"
                ? pathname === "/employee/dashboard"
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
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}
