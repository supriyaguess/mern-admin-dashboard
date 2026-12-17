// Compares response times with and without the Redis cache.
//
//   BASE_URL=http://localhost:9000 EMAIL=admin@example.com PASSWORD=... \
//     node scripts/benchmark.js [path] [seconds] [connections]
//
// "uncached" sends Cache-Control: no-cache, so every request goes to the database.
// "cached" is the normal request path. Start the server with a high RATE_LIMIT_MAX
// (e.g. RATE_LIMIT_MAX=1000000) or the global rate limiter will start returning 429.
import autocannon from "autocannon";

const BASE_URL = process.env.BASE_URL || "http://localhost:9000";
const [path = "/general/dashboard?range=30d", seconds = "10", connections = "10"] = process.argv.slice(2);

const login = async () => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: process.env.EMAIL, password: process.env.PASSWORD }),
  });
  if (!res.ok) throw new Error(`login failed (${res.status}); set EMAIL and PASSWORD`);
  return (await res.json()).token;
};

const run = (title, headers) =>
  autocannon({ url: BASE_URL + path, duration: Number(seconds), connections: Number(connections), headers, title });

const summarise = (label, r) => ({
  run: label,
  "req/s": Math.round(r.requests.average),
  "avg ms": r.latency.average,
  "p50 ms": r.latency.p50,
  "p97.5 ms": r.latency.p97_5,
  "p99 ms": r.latency.p99,
  "non-2xx": r.non2xx,
});

const token = await login();
const auth = { authorization: `Bearer ${token}` };

console.log(`GET ${path} for ${seconds}s, ${connections} connections\n`);
const uncached = await run("uncached", { ...auth, "cache-control": "no-cache" });
const cached = await run("cached", auth);
console.table([summarise("uncached (DB every time)", uncached), summarise("cached (Redis)", cached)]);

console.log(`median latency ${uncached.latency.p50} ms -> ${cached.latency.p50} ms; throughput x${(cached.requests.average / uncached.requests.average).toFixed(1)}`);
