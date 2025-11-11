import { Redis } from "@upstash/redis";

// Automatically loads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from your .env.local
export const redis = Redis.fromEnv();

/**
 * Example usage:
 * 
 * await redis.set("key", "value");
 * const value = await redis.get("key");
 * console.log(value);
 */
