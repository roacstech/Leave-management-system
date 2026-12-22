import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureProfileImageColumn } from "@/lib/profile-image";
import { getSystemSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// GET current user's full profile details
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await ensureProfileImageColumn();

    const [user, settings] = await Promise.all([
      prisma.user.findUnique({
        where: { id: Number(session.user.id) },
        select: {
          id: true,
          name: true,
          email: true,
          profileImage: true,
          role: true,
          designation: true,
          section: true,
          joiningDate: true,
          team: {
            select: {
              id: true,
              name: true,
              tl: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          reportingTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      getSystemSettings().catch(() => null),
    ]);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: {
        ...user,
        joiningDate: user.joiningDate
          ? user.joiningDate.toISOString().split("T")[0]
          : "",
        companyName: settings?.companyName || "ROACS",
        workLocation: "Kovilpalayam, Coimbatore",
        employeeCode: `EMP-${String(user.id).padStart(4, "0")}`,
      },
    });
  } catch (error: any) {
    console.error("Fetch profile error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load profile" },
      { status: 500 }
    );
  }
}

// PATCH update current user's editable profile details
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await ensureProfileImageColumn();

    const body = await request.json();
    const trimmedName = typeof body.name === "string" ? body.name.trim() : "";

    if (!trimmedName) {
      return NextResponse.json(
        { success: false, error: "Full name is required." },
        { status: 400 }
      );
    }

    const data: {
      name: string;
      joiningDate?: Date | null;
    } = {
      name: trimmedName,
    };

    if (body.joiningDate !== undefined) {
      if (!body.joiningDate) {
        data.joiningDate = null;
      } else {
        const parsed = new Date(body.joiningDate);
        if (isNaN(parsed.getTime())) {
          return NextResponse.json(
            { success: false, error: "Invalid joining date." },
            { status: 400 }
          );
        }
        data.joiningDate = parsed;
      }
    }

    const updated = await prisma.user.update({
      where: { id: Number(session.user.id) },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        profileImage: true,
        role: true,
        designation: true,
        section: true,
        joiningDate: true,
        team: {
          select: {
            id: true,
            name: true,
            tl: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        reportingTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      profile: {
        ...updated,
        joiningDate: updated.joiningDate
          ? updated.joiningDate.toISOString().split("T")[0]
          : "",
      },
    });
  } catch (error: any) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update profile" },
      { status: 500 }
    );
  }
}
