import { isIP } from "node:net";

export function normalizeIpAddress(address: string | null | undefined): string | null {
  const trimmed = address?.trim().toLowerCase();
  if (!trimmed) return null;

  const unwrapped =
    trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1)
      : trimmed;
  const normalized = unwrapped.startsWith("::ffff:")
    ? unwrapped.slice(7)
    : unwrapped;

  return isIP(normalized) ? normalized : null;
}

export function getClientIp(headers: Headers): string | null {
  // Forwarded IP headers must be overwritten by the trusted hosting proxy.
  const forwardedIp =
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0];

  return normalizeIpAddress(forwardedIp);
}

export function isAllowedClientIp(
  headers: Headers,
  allowedIp: string | null | undefined
): boolean {
  const expectedIp = normalizeIpAddress(allowedIp);
  const clientIp = getClientIp(headers);

  return expectedIp !== null && clientIp !== null && expectedIp === clientIp;
}
