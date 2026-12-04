import { randomUUID } from "node:crypto";
import { getRedis } from "../lib/redis";

export async function acquireLock(key: string, ttlSeconds: number): Promise<string | null> {
  const token = randomUUID();
  const result = await getRedis().set(key, token, "EX", ttlSeconds, "NX");
  return result === "OK" ? token : null;
}

export async function releaseLock(key: string, token: string): Promise<boolean> {
  const result = await getRedis().eval(
    `if redis.call("GET", KEYS[1]) == ARGV[1] then
       return redis.call("DEL", KEYS[1])
     else
       return 0
     end`,
    1, key, token,
  );
  return result === 1;
}

export function logLockDetails(key: string, ttlSeconds: number) {
  const acquiredAt = new Date();
  const expiresAt = new Date(acquiredAt.getTime() + ttlSeconds * 1000);
  console.info(`[REDIS][LOCK] ${key} acquired at ${formatTime(acquiredAt)} | expires at ${formatTime(expiresAt)} | TTL ${ttlSeconds}s`);
}

export function formatTime(date = new Date()) {
  return date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false });
}
