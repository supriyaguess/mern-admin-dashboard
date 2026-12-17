import Redis from "ioredis";

const CONNECT_TIMEOUT_MS = 2500;

let lastLogged = 0;
const logOnce = (message) => {
  // a down Redis would otherwise log an error on every retry
  if (Date.now() - lastLogged > 30000) {
    console.warn(`[redis] ${message}`);
    lastLogged = Date.now();
  }
};

const connect = async () => {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  const client = new Redis(url, {
    // fail fast instead of queueing commands while Redis is unreachable,
    // so requests fall back to the database straight away
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 2000,
    retryStrategy: (attempt) => Math.min(attempt * 500, 5000),
  });
  client.on("error", (err) => logOnce(`connection problem: ${err.message}`));

  // wait briefly so rate limiters can pick their store at startup
  await Promise.race([
    new Promise((resolve) => client.once("ready", resolve)),
    new Promise((resolve) => setTimeout(resolve, CONNECT_TIMEOUT_MS)),
  ]);
  if (client.status !== "ready") logOnce("not reachable at startup, caching is off until it connects");
  return client;
};

// null when REDIS_URL is not set. The app works without Redis, just without caching.
export const redis = await connect();

export const isRedisReady = () => redis?.status === "ready";

export const redisStatus = () => {
  if (!redis) return "disabled";
  return isRedisReady() ? "connected" : "unavailable";
};
