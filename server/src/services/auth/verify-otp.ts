import { getRedis } from "../../lib/redis";
import { prisma } from "../../lib/prisma";
import { issueTokens, otpHash, otpKey } from "../../util";

export async function verifyOtp(email: string, otp: string) {
  const key = otpKey(email);
  const matched = await getRedis().eval(
    `
    local value = redis.call('GET', KEYS[1])
    if not value then return 0 end
    local attempts = redis.call('INCR', KEYS[2])
    if attempts == 1 then redis.call('EXPIRE', KEYS[2], 300) end
    if attempts > 5 then redis.call('DEL', KEYS[1]); return 0 end
    if value ~= ARGV[1] then return 0 end
    redis.call('DEL', KEYS[1], KEYS[2]); return 1
  `,
    2,
    key,
    `${key}:attempts`,
    otpHash(email, otp),
  );
  if (Number(matched) !== 1) return null;
  await prisma.user.upsert({ where: { email }, create: { email }, update: {} });
  return issueTokens(email);
}
