// Read Pino NDJSON from a single, independently verified measurement window.
const { createInterface } = require("node:readline");

async function summarize(lines, window) {
  if (!["warm", "cold"].includes(window)) throw Error("Specify warm or cold");
  const seen = new Set(), groups = new Map();
  for await (const line of lines) {
    if (!line.trim()) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      throw Error("Invalid NDJSON");
    }
    if (row?.module !== "http" || row.msg !== "response" || !row.aiTask) continue;
    const { requestId, platform, aiTask, durationMs, status, providerCalls } = row;
    if (!["web", "android", "ios", "other"].includes(platform) ||
        !["search", "advice", "compare", "describe", "usage"].includes(aiTask) ||
        ![durationMs, status, providerCalls].every(n => Number.isSafeInteger(n) && n >= 0) ||
        status < 100 || status > 599 || typeof requestId !== "string" || !requestId.trim() ||
        seen.has(requestId)) throw Error("Invalid or duplicate AI record");
    seen.add(requestId);
    for (const task of aiTask === "usage" ? ["usage"] : [aiTask, "all-generation"]) {
      const key = platform + "/" + task;
      if (!groups.has(key)) groups.set(key, { times: [], calls: 0, errors: {} });
      const group = groups.get(key);
      group.calls += providerCalls;
      if (status >= 200 && status < 300) group.times.push(durationMs);
      else group.errors[status] = (group.errors[status] ?? 0) + 1;
    }
  }
  if (!seen.size) throw Error("No AI data");
  const metrics = {};
  for (const [key, { times, calls, errors }] of groups) {
    times.sort((a, b) => a - b);
    metrics[key] = { successes: times.length, providerCalls: calls, errors,
      serverP95Ms: times[Math.ceil(times.length * 0.95) - 1] ?? null };
  }
  return { window, requests: seen.size, metrics };
}

module.exports = { summarize };
if (require.main === module) {
  summarize(createInterface({ input: process.stdin }), process.argv[2])
    .then(report => console.log(JSON.stringify(report, null, 2)))
    .catch(() => {
      console.error("Expected warm or cold and valid, unique AI response records on stdin.");
      process.exitCode = 1;
    });
}
