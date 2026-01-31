import { Redis } from "@upstash/redis";

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

let redisClient: Redis | null | undefined = undefined;

export function getKV(): Redis | null {
  if (redisClient === undefined) {
    redisClient = getRedis();
  }
  return redisClient;
}
