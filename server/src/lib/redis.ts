import Redis from "ioredis";

export const connection = {
  host: process.env.REDIS_HOST ?? "app-redis",
  port: Number(process.env.REDIS_PORT ?? "6379"),
  username: process.env.REDIS_USERNAME ?? "default",
  password: process.env.REDIS_PASSWORD || "12345678",
  connectTimeout: 3000,
  tls: {},
};

let redis: Redis | undefined;

export function getRedis() {
  return (redis ??= new Redis({ ...connection, maxRetriesPerRequest: null }));
}
