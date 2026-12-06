import Redis from "ioredis";
import { config } from "../config";

export const connection = {
  host: config.redisHost,
  port: config.redisPort,
  username: config.redisUsername,
  password: config.redisPassword,
  connectTimeout: 3000,
  tls: {},
};

let redis: Redis | undefined;

export function getRedis() {
  return (redis ??= new Redis({ ...connection, maxRetriesPerRequest: null }));
}
