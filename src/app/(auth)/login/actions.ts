"use server";

import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getClientIp, isAllowedClientIp } from "@/lib/client-ip";
import { AuthError } from "next-auth";
import { headers } from "next/headers";

export interface LoginResult {
  success: boolean;
  error?: "INACTIVE_ACCOUNT" | "INVALID_CREDENTIALS" | "IP_NOT_ALLOWED" | "SERVER_ERROR";
  message?: string;
}

export async function loginWithCredentials(formData: {
  email: string;
  password: string;
}): Promise<LoginResult> {
  try {
    const email = String(formData.email ?? "").trim().toLowerCase();
    const password = String(formData.password ?? "");

    if (!email || !password) {
      return {
        success: false,
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      };
    }

    // 1. Fetch user from DB
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return {
        success: false,
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      };
    }

    // 2. Check if user account is deactivated
    if (!user.isActive) {
      return {
        success: false,
        error: "INACTIVE_ACCOUNT",
        message: "Your account has been deactivated. Please contact your administrator.",
      };
    }

    // 3. Check password
    if (password !== user.password) {
      return {
        success: false,
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      };
    }

    if (user.role === "EMPLOYEE" && user.allowedLoginIp?.trim()) {
      const requestHeaders = await headers();
      if (!isAllowedClientIp(requestHeaders, user.allowedLoginIp)) {
        const detectedIp = getClientIp(requestHeaders);
        return {
          success: false,
          error: "IP_NOT_ALLOWED",
          message: detectedIp
            ? `This employee account can only sign in from its assigned IP (${user.allowedLoginIp}). Your detected IP is ${detectedIp}. Contact your administrator if your network has changed.`
            : "Could not verify your network IP address against this account's allowed IP. Contact your administrator.",
        };
      }
    }

    // 4. Authenticate via NextAuth to create session cookie and redirect directly to role dashboard
    let targetPath = "/employee/dashboard";
    if (user.role === "ADMIN") targetPath = "/admin/dashboard";
    else if (user.role === "TL") targetPath = "/tl/dashboard";
    else if (user.role === "CEO") targetPath = "/ceo/dashboard";

    await signIn("credentials", {
      email,
      password,
      redirectTo: targetPath,
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof AuthError) {
      return {
        success: false,
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      };
    }

    // If it's a redirect error (NEXT_REDIRECT thrown by NextAuth/Next.js), rethrow
    if (
      error?.message?.includes("NEXT_REDIRECT") ||
      error?.digest?.startsWith("NEXT_REDIRECT") ||
      error?.name === "NEXT_REDIRECT" ||
      error?.message === "NEXT_REDIRECT" ||
      (typeof error?.digest === "string" && error.digest.includes("NEXT_REDIRECT"))
    ) {
      throw error;
    }

    console.error("Login Server Action error:", error);
    return {
      success: false,
      error: "SERVER_ERROR",
      message: "An unexpected error occurred. Please try again.",
    };
  }
}
