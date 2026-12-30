import crypto from "crypto";

function getSecret(): string {
  return (
    process.env.UNSUBSCRIBE_SECRET ||
    process.env.RESEND_API_KEY ||
    "rawdio-unsubscribe-secret"
  );
}

export function createUnsubscribeToken(uid: string, email: string): string {
  const payload = `${uid}:${email.toLowerCase().trim()}`;
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function verifyUnsubscribeToken(uid: string, email: string, token: string): boolean {
  if (!uid || !email || !token) return false;
  const expected = createUnsubscribeToken(uid, email);
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://rawdio.fr").replace(/\/$/, "");
}

export function buildUnsubscribePageUrl(uid: string, email: string): string {
  const token = createUnsubscribeToken(uid, email);
  const params = new URLSearchParams({
    uid,
    email: email.toLowerCase().trim(),
    token,
  });
  return `${getBaseUrl()}/unsubscribe?${params.toString()}`;
}

export function buildOneClickUnsubscribeApiUrl(uid: string, email: string): string {
  const token = createUnsubscribeToken(uid, email);
  const params = new URLSearchParams({
    uid,
    email: email.toLowerCase().trim(),
    token,
  });
  return `${getBaseUrl()}/api/unsubscribe?${params.toString()}`;
}

