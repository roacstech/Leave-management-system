import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSystemSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// GET monthly attendance logs, shift summary, and today's status for employee
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "EMPLOYEE") {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const userId = Number(session.user.id);
    const { searchParams } = new URL(request.url);

    const now = new Date();
    const month = parseInt(searchParams.get("month") || `${now.getMonth() + 1}`, 10);
    const year = parseInt(searchParams.get("year") || `${now.getFullYear()}`, 10);
    const statusFilter = searchParams.get("status") || "ALL";

    const startOfMonth = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [settings, attendanceRecords, approvedLeaves, holidays, todayRecord] = await Promise.all([
      getSystemSettings(),
      prisma.attendance.findMany({
        where: {
          userId,
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        orderBy: {
          date: "desc",
        },
      }),
      prisma.leaveRequest.findMany({
        where: {
          userId,
          status: "APPROVED",
          startDate: { lte: endOfMonth },
          endDate: { gte: startOfMonth },
        },
        include: {
          leaveType: {
            select: { name: true, code: true },
          },
        },
      }),
      prisma.holiday.findMany({
        where: {
          fromDate: { lte: endOfMonth },
          toDate: { gte: startOfMonth },
        },
      }),
      prisma.attendance.findFirst({
        where: {
          userId,
          date: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),
    ]);

    // Build day-by-day logs for the month
    const daysInMonth = new Date(year, month, 0).getDate();
    const logs = [];

    let presentCount = 0;
    let lateCount = 0;
    let halfDayCount = 0;
    let leaveCount = 0;
    let totalWorkHours = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const curDate = new Date(year, month - 1, d);
      const isFuture = curDate > now && curDate.toDateString() !== now.toDateString();

      // Find attendance for this day
      const record = attendanceRecords.find(
        (a) => new Date(a.date).toDateString() === curDate.toDateString()
      );

      // Find holiday for this day
      const holiday = holidays.find((h) => {
        if (h.fromDate && h.toDate) {
          const from = new Date(h.fromDate);
          from.setHours(0, 0, 0, 0);
          const to = new Date(h.toDate);
          to.setHours(23, 59, 59, 999);
          return curDate >= from && curDate <= to;
        }
        return false;
      });

      // Find approved leave for this day
      const leave = approvedLeaves.find((l) => {
        const s = new Date(l.startDate);
        s.setHours(0, 0, 0, 0);
        const e = new Date(l.endDate);
        e.setHours(23, 59, 59, 999);
        return curDate >= s && curDate <= e;
      });

      let workHours = null;
      if (record?.checkIn && record?.checkOut) {
        const diff = new Date(record.checkOut).getTime() - new Date(record.checkIn).getTime();
        if (diff > 0) {
          workHours = Math.round((diff / (1000 * 60 * 60)) * 10) / 10;
          totalWorkHours += workHours;
        }
      }

      let displayStatus = "ABSENT";
      if (holiday) {
        displayStatus = "HOLIDAY";
      } else if (leave) {
        displayStatus = "ON_LEAVE";
        leaveCount++;
      } else if (record) {
        displayStatus = record.status;
        if (record.status === "PRESENT") presentCount++;
        else if (record.status === "LATE") lateCount++;
        else if (record.status === "HALF_DAY") halfDayCount++;
      } else if (curDate.getDay() === 0 || curDate.getDay() === 6) {
        displayStatus = "WEEKEND";
      } else if (isFuture) {
        displayStatus = "SCHEDULED";
      }

      logs.push({
        day: d,
        date: curDate.toISOString(),
        dayOfWeek: curDate.getDay(),
        checkIn: record?.checkIn || null,
        checkOut: record?.checkOut || null,
        workHours,
        status: displayStatus,
        holidayName: holiday?.name || null,
        leaveDetails: leave
          ? `${leave.leaveType.name} (${leave.leaveType.code})`
          : null,
        isFuture,
      });
    }

    // Filter logs if requested
    const filteredLogs = logs.filter((log) => {
      if (statusFilter === "ALL") return true;
      if (statusFilter === "PRESENT") return log.status === "PRESENT";
      if (statusFilter === "LATE") return log.status === "LATE";
      if (statusFilter === "HALF_DAY") return log.status === "HALF_DAY";
      if (statusFilter === "ON_LEAVE") return log.status === "ON_LEAVE";
      if (statusFilter === "ABSENT") return log.status === "ABSENT";
      return true;
    });

    const workedDaysCount = presentCount + lateCount + halfDayCount;
    const avgHoursPerDay =
      workedDaysCount > 0 ? Math.round((totalWorkHours / workedDaysCount) * 10) / 10 : 0;

    let todayWorkHours = null;
    if (todayRecord?.checkIn && todayRecord?.checkOut) {
      const diff = new Date(todayRecord.checkOut).getTime() - new Date(todayRecord.checkIn).getTime();
      if (diff > 0) todayWorkHours = Math.round((diff / (1000 * 60 * 60)) * 10) / 10;
    }

    return NextResponse.json({
      success: true,
      month,
      year,
      summary: {
        presentCount,
        lateCount,
        halfDayCount,
        leaveCount,
        totalWorkHours: Math.round(totalWorkHours * 10) / 10,
        avgHoursPerDay,
        workedDaysCount,
      },
      todayStatus: todayRecord
        ? {
            id: todayRecord.id,
            checkIn: todayRecord.checkIn,
            checkOut: todayRecord.checkOut,
            status: todayRecord.status,
            workHours: todayWorkHours,
          }
        : null,
      logs: filteredLogs.reverse(), // Most recent days first
      settings: {
        officeStartTime: settings.officeStartTime || "10:00 AM",
        officeEndTime: settings.officeEndTime || "07:00 PM",
        gracePeriodMinutes: settings.gracePeriodMinutes ?? 10,
      },
    });
  } catch (error: any) {
    console.error("Fetch employee attendance error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load attendance records" },
      { status: 500 }
    );
  }
}

// POST handle Employee self check-in / check-out punch
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "EMPLOYEE") {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const userId = Number(session.user.id);
    const body = await request.json();
    const { action } = body; // "CHECK_IN" | "CHECK_OUT" | "RESET"

    if (!action || (action !== "CHECK_IN" && action !== "CHECK_OUT" && action !== "RESET")) {
      return NextResponse.json(
        { success: false, error: "Invalid action. Specify CHECK_IN, CHECK_OUT, or RESET." },
        { status: 400 }
      );
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const settings = await getSystemSettings();

    // Check existing attendance for today
    const existing = await prisma.attendance.findFirst({
      where: {
        userId,
        date: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    });

    if (action === "CHECK_IN") {
      if (existing?.checkIn) {
        return NextResponse.json(
          { success: false, error: "You have already checked in for today." },
          { status: 400 }
        );
      }

      // Determine if check-in is late (officeStartTime + gracePeriodMinutes) in configured timezone
      let status = "PRESENT";
      try {
        const tz = settings.timezone || "Asia/Kolkata";
        const tzParts = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }).formatToParts(now);
        const nowHour = parseInt(tzParts.find((p) => p.type === "hour")?.value || "0", 10) % 24;
        const nowMin = parseInt(tzParts.find((p) => p.type === "minute")?.value || "0", 10);
        const nowTotalMins = nowHour * 60 + nowMin;

        const [timePart, meridiem] = (settings.officeStartTime || "10:00 AM").trim().split(/\s+/);
        let [startHour, startMin] = timePart.split(":").map(Number);
        if (meridiem?.toUpperCase() === "PM" && startHour < 12) startHour += 12;
        if (meridiem?.toUpperCase() === "AM" && startHour === 12) startHour = 0;

        const graceLimitMins = startHour * 60 + startMin + (settings.gracePeriodMinutes ?? 10);

        if (nowTotalMins > graceLimitMins) {
          status = "LATE";
        }
      } catch (err) {
        console.warn("Could not calculate late threshold:", err);
      }

      let attendanceRecord;
      if (existing) {
        attendanceRecord = await prisma.attendance.update({
          where: { id: existing.id },
          data: {
            checkIn: now,
            status,
          },
        });
      } else {
        attendanceRecord = await prisma.attendance.create({
          data: {
            userId,
            date: startOfToday,
            checkIn: now,
            status,
          },
        });
      }

      // Log punch-in for admin monitoring
      try {
        await prisma.auditLog.create({
          data: {
            userId,
            action: "PUNCH_IN",
            entity: "Attendance",
            entityId: attendanceRecord.id,
            details: `Punched in at ${now.toISOString()} (${status})`.substring(0, 191),
          },
        });
      } catch (auditErr) {
        console.warn("Audit log error on punch in:", auditErr);
      }

      return NextResponse.json({
        success: true,
        message: status === "LATE" ? "Punched in (Marked Late)" : "Punched in successfully!",
        attendance: attendanceRecord,
      });
    }

    if (action === "CHECK_OUT") {
      if (!existing?.checkIn) {
        return NextResponse.json(
          { success: false, error: "Please punch in first before punching out." },
          { status: 400 }
        );
      }

      if (existing.checkOut) {
        return NextResponse.json(
          { success: false, error: "You have already punched out for today." },
          { status: 400 }
        );
      }

      const diffMs = Math.max(0, now.getTime() - new Date(existing.checkIn).getTime());
      const workHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
      const totalMins = Math.floor(diffMs / 60000);
      const hrs = Math.floor(totalMins / 60);
      const mins = totalMins % 60;
      const formattedDuration = `${hrs}h ${mins}m`;

      const attendanceRecord = await prisma.attendance.update({
        where: { id: existing.id },
        data: {
          checkOut: now,
        },
      });

      // Log punch-out and calculated hours for admin monitoring
      try {
        await prisma.auditLog.create({
          data: {
            userId,
            action: "PUNCH_OUT",
            entity: "Attendance",
            entityId: attendanceRecord.id,
            details: `Punched out at ${now.toISOString()} (Worked: ${formattedDuration} / ${workHours} hrs)`.substring(0, 191),
          },
        });
      } catch (auditErr) {
        console.warn("Audit log error on punch out:", auditErr);
      }

      return NextResponse.json({
        success: true,
        message: `Punched out! Total worked: ${formattedDuration}`,
        workHours,
        formattedDuration,
        attendance: attendanceRecord,
      });
    }

    if (action === "RESET") {
      if (existing) {
        await prisma.attendance.delete({
          where: { id: existing.id },
        });
      }

      return NextResponse.json({
        success: true,
        message: "Today's punch reset.",
      });
    }

    return NextResponse.json({ success: false, error: "Unhandled action" }, { status: 400 });
  } catch (error: any) {
    console.error("Employee self attendance error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process attendance punch" },
      { status: 500 }
    );
  }
}
