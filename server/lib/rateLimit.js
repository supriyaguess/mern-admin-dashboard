import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis, isRedisReady } from "./redis.js";

// Uses Redis for the counters when it is available, so limits are shared between
// server instances and survive restarts. Otherwise it falls back to in-memory counters.
export const createLimiter = ({ prefix, windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit,
    message,
    standardHeaders: true,
    legacyHeaders: false,
    // if Redis fails mid-request, let the request through instead of returning an error
    passOnStoreError: true,
    ...(isRedisReady() && {
      store: new RedisStore({
        prefix: `${process.env.CACHE_PREFIX || "ecom:"}rl:${prefix}:`,
        sendCommand: (...args) => redis.call(...args),
      }),
    }),
  });
