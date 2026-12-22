import { prisma } from "./db";

let hasEnsuredProfileImageCol = false;
let ensureProfileImagePromise: Promise<void> | null = null;

export const MAX_PROFILE_IMAGE_LENGTH = 2 * 1024 * 1024; // ~2 MB base64 string

export async function ensureProfileImageColumn(): Promise<void> {
  if (hasEnsuredProfileImageCol) return;
  if (ensureProfileImagePromise) return ensureProfileImagePromise;

  ensureProfileImagePromise = (async () => {
    try {
      await prisma.$executeRawUnsafe(
        "ALTER TABLE `User` ADD COLUMN `profileImage` LONGTEXT NULL;"
      );
    } catch (err: any) {
      const message = String(err?.message ?? "");
      const dbCode = String(err?.meta?.code ?? err?.cause?.code ?? "");
      if (
        dbCode !== "ER_DUP_FIELDNAME" &&
        dbCode !== "1060" &&
        !message.includes("Duplicate column") &&
        !message.includes("ER_DUP_FIELDNAME") &&
        !message.includes("1060")
      ) {
        throw err;
      }
    }
    hasEnsuredProfileImageCol = true;
  })().finally(() => {
    ensureProfileImagePromise = null;
  });

  return ensureProfileImagePromise;
}

export function isValidProfileImageDataUrl(value: string): boolean {
  if (!value || value.length > MAX_PROFILE_IMAGE_LENGTH) return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(
    value
  );
}
