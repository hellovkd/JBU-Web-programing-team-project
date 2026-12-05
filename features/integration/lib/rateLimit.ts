import { normalizeEmail, validEmail } from "@/features/integration/lib/authValidation";

const WINDOW_MS = 60_000;
const MAX_EMAIL_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 20;
const MAX_TRACKED_BUCKETS = 20_000;

type Bucket = {
  count: number;
  resetAt: number;
};

declare global {
  var jbuLoginRateLimitBuckets: Map<string, Bucket> | undefined;
}

const buckets =
  global.jbuLoginRateLimitBuckets ?? new Map<string, Bucket>();
global.jbuLoginRateLimitBuckets = buckets;

function removeExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

function consume(key: string, limit: number, now: number): boolean {
  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_TRACKED_BUCKETS) removeExpiredBuckets(now);
    // 새 식별자가 과도하게 쌓이면 추가 키를 거부해 메모리 사용량을 제한합니다.
    if (buckets.size >= MAX_TRACKED_BUCKETS) return false;
    bucket = { count: 1, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
    return true;
  }

  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function checkLoginRateLimit(
  emailValue: unknown,
  requestHeaders: Headers,
): boolean {
  const now = Date.now();
  const email = normalizeEmail(emailValue);
  // IP 헤더는 이를 설정하거나 덮어쓰는 신뢰된 호스팅 프록시 뒤에서만 사용해야 합니다.
  const clientIp =
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "";

  const checks: Array<{ key: string; limit: number }> = [];
  if (validEmail(email)) {
    checks.push({ key: "email:" + email, limit: MAX_EMAIL_ATTEMPTS });
  }
  if (clientIp) {
    checks.push({ key: "ip:" + clientIp, limit: MAX_IP_ATTEMPTS });
  }
  if (checks.length === 0) return true;

  // 이메일과 IP 카운터를 함께 갱신해 한쪽 식별자 변경만으로는 우회하기 어렵게 합니다.
  return checks
    .map(({ key, limit }) => consume(key, limit, now))
    .every(Boolean);
}
