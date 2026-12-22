"use server";

import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  DEVICE_COOKIE_MAX_AGE,
  DEVICE_COOKIE_NAME,
  buildDeviceLabel,
  ensureDeviceBindingColumns,
  generateDeviceToken,
  hashDeviceToken,
  isSecureRequest,
  verifyDeviceTokenHash,
} from "@/lib/device-binding";
import { AuthError } from "next-auth";
import { cookies, headers } from "next/headers";

export interface LoginResult {
  success: boolean;
  error?:
    | "INACTIVE_ACCOUNT"
    | "INVALID_CREDENTIALS"
    | "DEVICE_NOT_ALLOWED"
    | "SERVER_ERROR";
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

    await ensureDeviceBindingColumns();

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
        message:
          "Your account has been deactivated. Please contact your administrator.",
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

    // 4. Enforce approved laptop/browser device binding for employees
    let verifiedDeviceToken = "";
    if (user.role === "EMPLOYEE" && user.deviceBindingEnabled) {
      const requestHeaders = await headers();
      const cookieStore = await cookies();
      const existingToken = cookieStore.get(DEVICE_COOKIE_NAME)?.value?.trim() || "";
      const secureCookie = isSecureRequest(requestHeaders);

      if (user.approvedDeviceHash) {
        if (!verifyDeviceTokenHash(existingToken, user.approvedDeviceHash)) {
          return {
            success: false,
            error: "DEVICE_NOT_ALLOWED",
            message: `This employee account is locked to another device (${user.approvedDeviceLabel || "Approved Device"}). Sign in from your approved laptop/browser or ask your administrator to reset your device.`,
          };
        }

        verifiedDeviceToken = existingToken;
        // Refresh sliding 1-year expiration so active approved laptops stay bound.
        cookieStore.set(DEVICE_COOKIE_NAME, existingToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: secureCookie,
          path: "/",
          maxAge: DEVICE_COOKIE_MAX_AGE,
        });
      } else {
        // First login (or after Admin reset): bind this laptop/browser to the employee.
        let tokenToBind = existingToken;
        if (tokenToBind) {
          const existingHash = hashDeviceToken(tokenToBind);
          const alreadyOwned = await prisma.user.findFirst({
            where: {
              id: { not: user.id },
              role: "EMPLOYEE",
              approvedDeviceHash: existingHash,
            },
            select: { id: true },
          });

          if (alreadyOwned) {
            return {
              success: false,
              error: "DEVICE_NOT_ALLOWED",
              message:
                "This laptop/browser is already bound to another employee account. Please use your own laptop or ask your administrator to reset the device.",
            };
          }
        } else {
          tokenToBind = generateDeviceToken();
        }

        const deviceHash = hashDeviceToken(tokenToBind);
        const deviceLabel = buildDeviceLabel(requestHeaders.get("user-agent"));

        // Atomic bind so two simultaneous logins cannot overwrite each other.
        const bindResult = await prisma.user.updateMany({
          where: {
            id: user.id,
            approvedDeviceHash: null,
          },
          data: {
            approvedDeviceHash: deviceHash,
            approvedDeviceLabel: deviceLabel,
            approvedDeviceBoundAt: new Date(),
          },
        });

        if (bindResult.count === 0) {
          return {
            success: false,
            error: "DEVICE_NOT_ALLOWED",
            message:
              "This employee account was just bound to another device. Contact your administrator to reset it.",
          };
        }

        verifiedDeviceToken = tokenToBind;
        cookieStore.set(DEVICE_COOKIE_NAME, tokenToBind, {
          httpOnly: true,
          sameSite: "lax",
          secure: secureCookie,
          path: "/",
          maxAge: DEVICE_COOKIE_MAX_AGE,
        });

        try {
          await prisma.auditLog.create({
            data: {
              userId: user.id,
              action: "DEVICE_BOUND",
              entity: "User",
              entityId: user.id,
              details: `Bound approved device: ${deviceLabel}`.substring(0, 191),
            },
          });
        } catch (auditErr) {
          console.warn("Audit log error on device bind:", auditErr);
        }
      }
    }

    // 5. Authenticate via NextAuth to create session cookie and redirect directly to role dashboard
    let targetPath = "/employee/dashboard";
    if (user.role === "ADMIN") targetPath = "/admin/dashboard";
    else if (user.role === "TL") targetPath = "/tl/dashboard";
    else if (user.role === "CEO") targetPath = "/ceo/dashboard";

    await signIn("credentials", {
      email,
      password,
      deviceToken: verifiedDeviceToken,
      redirectTo: targetPath,
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof AuthError) {
      if ((error as any)?.code === "device_not_allowed") {
        return {
          success: false,
          error: "DEVICE_NOT_ALLOWED",
          message:
            "This employee account is locked to another device. Sign in from your approved laptop/browser or ask your administrator to reset it.",
        };
      }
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
