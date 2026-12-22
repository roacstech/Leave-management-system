import { isIP } from "node:net";

export function normalizeIpAddress(address: string | null | undefined): string | null {
  const trimmed = address?.trim().toLowerCase();
  if (!trimmed) return null;

  // Strip port suffix from IPv4 addresses like "203.0.113.10:54321"
  let candidate = trimmed;
  if (candidate.startsWith("[") && candidate.includes("]")) {
    candidate = candidate.slice(1, candidate.indexOf("]"));
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(candidate)) {
    candidate = candidate.slice(0, candidate.lastIndexOf(":"));
  }

  const normalized = candidate.startsWith("::ffff:")
    ? candidate.slice(7)
    : candidate;

  return isIP(normalized) ? normalized : null;
}

export function getClientIp(headers: Headers): string | null {
  const directHeaders = [
    "cf-connecting-ip",
    "true-client-ip",
    "x-real-ip",
    "x-client-ip",
    "fastly-client-ip",
  ];

  for (const name of directHeaders) {
    const normalized = normalizeIpAddress(headers.get(name));
    if (normalized) return normalized;
  }

  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    for (const part of forwardedFor.split(",")) {
      const normalized = normalizeIpAddress(part);
      if (normalized) return normalized;
    }
  }

  return null;
}

function isLoopbackIp(ip: string | null): boolean {
  return ip === "127.0.0.1" || ip === "::1";
}

export function isAllowedClientIp(
  headers: Headers,
  allowedIp: string | null | undefined
): boolean {
  // Optional: when no allowed IP is configured, allow login from any network.
  if (!allowedIp || !allowedIp.trim()) {
    return true;
  }

  const expectedIp = normalizeIpAddress(allowedIp);
  const clientIp = getClientIp(headers);

  // Local development requests arrive from localhost (::1 / 127.0.0.1), not your ISP public IP.
  if (process.env.NODE_ENV !== "production" && isLoopbackIp(clientIp)) {
    return true;
  }

  return expectedIp !== null && clientIp !== null && expectedIp === clientIp;
}
