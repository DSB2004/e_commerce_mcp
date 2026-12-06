import { randomInt } from "node:crypto";
import { getRedis } from "../../lib/redis";
import { otpKey, otpHash } from "../../util";

export async function requestOtp(email: string, ip: string | undefined) {
  const redis = getRedis();
  const key = otpKey(email);
  const rateLimit = `local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], 60) end; return n`;
  if (Number(await redis.eval(rateLimit, 1, `auth:ip:${ip}`)) > 20)
    return false;
  if (Number(await redis.eval(rateLimit, 1, `${key}:rate`)) > 3) return false;
  const otp = randomInt(0, 1000000).toString().padStart(6, "0");
  await redis.set(key, otpHash(email, otp), "EX", 300);
  await redis.del(`${key}:attempts`);
  console.log(`Login OTP for ${email}: ${otp}`);
  return true;
}
