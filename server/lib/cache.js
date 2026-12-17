import { redis, isRedisReady } from "./redis.js";

const PREFIX = process.env.CACHE_PREFIX || "ecom:";
const DEFAULT_TTL_SECONDS = Number(process.env.CACHE_TTL_SECONDS) || 300;

// requests currently loading the same key share one database call
const inFlight = new Map();
// bumped on every invalidation, so a load that started before a write can't store stale data
let generation = 0;

const wantsFresh = (req) => /no-cache/i.test(req.headers["cache-control"] || "");

/**
 * Cache-aside: return the cached body if there is one, otherwise run `load`,
 * store the result for `ttl` seconds and return it.
 * The cache holds the serialised JSON string, so a hit can be sent as-is
 * without parsing and re-serialising it.
 * `status` is HIT, MISS, BYPASS (client sent Cache-Control: no-cache) or SKIP (Redis is off/down).
 * Redis problems never fail the request; we just go to the database.
 */
export const getOrSet = async (key, load, { ttl = DEFAULT_TTL_SECONDS, bypass = false } = {}) => {
  const fullKey = PREFIX + key;
  const usable = isRedisReady();

  if (usable && !bypass) {
    try {
      const cached = await redis.get(fullKey);
      if (cached !== null) return { body: cached, status: "HIT" };
    } catch {
      // fall through to the database
    }
  }

  let pending = inFlight.get(fullKey);
  if (!pending) {
    const startedAt = generation;
    pending = (async () => {
      const value = await load();
      if (value == null) return null;

      const body = JSON.stringify(value);
      if (usable && startedAt === generation) {
        try {
          await redis.set(fullKey, body, "EX", ttl);
        } catch {
          // caching is best effort
        }
      }
      return body;
    })().finally(() => {
      if (inFlight.get(fullKey) === pending) inFlight.delete(fullKey);
    });
    inFlight.set(fullKey, pending);
  }

  const body = await pending;
  const status = !usable ? "SKIP" : bypass ? "BYPASS" : "MISS";
  return { body, status };
};

// Sends the JSON response and tells the client how it was served (X-Cache header).
export const respondCached = async (req, res, key, load, options) => {
  const { body, status } = await getOrSet(key, load, { ...options, bypass: wantsFresh(req) });
  if (body == null) return res.status(404).json({ message: "Not found" });
  res.set("X-Cache", status).status(200).type("application/json").send(body);
};

export const invalidate = async (...keys) => {
  generation += 1;
  inFlight.clear();
  if (!isRedisReady() || keys.length === 0) return;
  try {
    await redis.del(keys.map((key) => PREFIX + key));
  } catch {
    // entries will expire on their own TTL
  }
};
