import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "./db";

export const DEVICE_COOKIE_NAME = "lms_device_token";
export const DEVICE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

let hasEnsuredDeviceColumns = false;
let ensureDeviceColumnsPromise: Promise<void> | null = null;

export async function ensureDeviceBindingColumns(): Promise<void> {
  if (hasEnsuredDeviceColumns) return;
  if (ensureDeviceColumnsPromise) return ensureDeviceColumnsPromise;

  ensureDeviceColumnsPromise = (async () => {
    const statements = [
      "ALTER TABLE `User` ADD COLUMN `deviceBindingEnabled` BOOLEAN NOT NULL DEFAULT true;",
      "ALTER TABLE `User` ADD COLUMN `approvedDeviceHash` CHAR(64) NULL;",
      "ALTER TABLE `User` ADD COLUMN `approvedDeviceLabel` VARCHAR(191) NULL;",
      "ALTER TABLE `User` ADD COLUMN `approvedDeviceBoundAt` DATETIME(3) NULL;",
    ];

    for (const sql of statements) {
      try {
        await prisma.$executeRawUnsafe(sql);
      } catch (err: any) {
        const message = String(err?.message ?? "");
        const dbCode = String(err?.meta?.code ?? err?.cause?.code ?? "");
        if (
          dbCode === "ER_DUP_FIELDNAME" ||
          dbCode === "1060" ||
          message.includes("Duplicate column") ||
          message.includes("ER_DUP_FIELDNAME") ||
          message.includes("1060")
        ) {
          continue;
        }
        throw err;
      }
    }

    hasEnsuredDeviceColumns = true;
  })().finally(() => {
    ensureDeviceColumnsPromise = null;
  });

  return ensureDeviceColumnsPromise;
}

export function generateDeviceToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashDeviceToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyDeviceTokenHash(
  token: string | null | undefined,
  expectedHash: string | null | undefined
): boolean {
  const cleanToken = token?.trim();
  const cleanHash = expectedHash?.trim().toLowerCase();
  if (!cleanToken || !cleanHash || !/^[0-9a-f]{64}$/.test(cleanHash)) {
    return false;
  }

  const actualBuf = Buffer.from(hashDeviceToken(cleanToken), "hex");
  const expectedBuf = Buffer.from(cleanHash, "hex");
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(actualBuf, expectedBuf);
}

export function readDeviceTokenFromHeaders(headers: Headers): string | null {
  const cookieHeader = headers.get("cookie");
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key !== DEVICE_COOKIE_NAME) continue;
    const rawValue = part.slice(eqIdx + 1).trim();
    if (!rawValue) return null;
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return null;
}

export function buildDeviceLabel(userAgent: string | null | undefined): string {
  const ua = userAgent?.trim() || "";
  if (!ua) return "Approved Browser";

  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Brave/i.test(ua)) browser = "Brave";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  let os = "Device";
  if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} on ${os}`.slice(0, 191);
}

export function isSecureRequest(headers: Headers): boolean {
  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto) {
    return forwardedProto === "https";
  }

  const origin = headers.get("origin")?.toLowerCase() ?? "";
  if (origin.startsWith("https://")) return true;

  const referer = headers.get("referer")?.toLowerCase() ?? "";
  if (referer.startsWith("https://")) return true;

  return false;
}
