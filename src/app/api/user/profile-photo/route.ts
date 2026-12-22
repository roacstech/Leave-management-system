import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  ensureProfileImageColumn,
  isValidProfileImageDataUrl,
} from "@/lib/profile-image";

export const dynamic = "force-dynamic";

// GET current user's profile photo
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

    const user = await prisma.user.findUnique({
      where: { id: Number(session.user.id) },
      select: { profileImage: true },
    });

    return NextResponse.json({
      success: true,
      profileImage: user?.profileImage ?? null,
    });
  } catch (error: any) {
    console.error("Fetch profile photo error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load profile photo" },
      { status: 500 }
    );
  }
}

// PATCH upload/update or remove current user's profile photo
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
    const { profileImage } = body;

    let valueToSave: string | null = null;
    if (profileImage !== null && profileImage !== undefined && profileImage !== "") {
      if (typeof profileImage !== "string" || !isValidProfileImageDataUrl(profileImage)) {
        return NextResponse.json(
          {
            success: false,
            error: "Please upload a valid image (PNG, JPG, WebP, or GIF) under 1.5 MB.",
          },
          { status: 400 }
        );
      }
      valueToSave = profileImage;
    }

    const updated = await prisma.user.update({
      where: { id: Number(session.user.id) },
      data: { profileImage: valueToSave },
      select: { profileImage: true },
    });

    return NextResponse.json({
      success: true,
      message: valueToSave ? "Profile photo updated!" : "Profile photo removed.",
      profileImage: updated.profileImage,
    });
  } catch (error: any) {
    console.error("Update profile photo error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save profile photo" },
      { status: 500 }
    );
  }
}
