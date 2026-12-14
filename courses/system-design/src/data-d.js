/* ===== Module 1: What-breaks variants (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function failDecode(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy", killNode: null, hitRatio: 0.9, note: "" },
    { id: "cache", label: "Cache down", killNode: "cache", hitRatio: 0,
      note: "Redis is unreachable. Every read falls through to Postgres.",
      fix: "Fix: short cache timeout (≤50 ms) and fall back to the DB, cap concurrent DB queries so it cannot be overwhelmed, and run Redis with a replica so a single node loss is a failover, not an outage.",
      patch: {
        6: { type: "fail", ms: 50, info: "GET timed out after 50 ms", caption: "The API server tries Redis and waits. No answer. After 50 ms it gives up.",
             why: "A short timeout limits the damage. With a 2 s default timeout, every request would hang for 2 s.",
             decode: failDecode("WARN cache get failed key=rev:emea:30d err=\"i/o timeout\" after=50ms", "Error", "i/o timeout after 50 ms", "The cache host is down. The timeout is what stops this from freezing the API.") },
        7: null,
        10: { type: "fail", ms: 0, info: "SET skipped, cache unavailable", caption: "The API server cannot save the result, so nothing is cached.", why: "Every later request will also go to the database." },
        14: { type: "fail", ms: 50, info: "GET timed out after 50 ms", caption: "Analyst 2's request also waits 50 ms for a cache that is not there.", why: "Without a circuit breaker, every request pays the timeout." },
        15: [{ n: 15, from: "app", to: "db", type: "req", ms: 85, info: "SELECT … same aggregate again", caption: "So the same 85 ms query runs again on Postgres.", why: "No cache means the DB does every read. At 2,000 req/s that is above its ~1,500/s limit.", tip: "DB does all the work now.",
               decode: failDecode("LOG duration: 85.112 ms  statement: SELECT date_trunc('day', order_date)…", "Repeat query", "85 ms each time", "Identical work done again because nothing remembered the answer.") },
             { n: "15b", from: "db", to: "app", type: "resp", ms: 1, info: "30 rows, 1.9 KB", caption: "Postgres answers, but it is doing 10× its normal work.", why: "Move the Load slider: the bottleneck jumps to the DB at a fraction of the usual traffic.", tip: "Same answer, much more load." }],
        16: { info: "200 OK, total ≈ 168 ms", caption: "Analyst 2 waits about 168 ms instead of 33 ms.", why: "50 ms wasted on the timeout plus 85 ms of DB work. Users notice; the DB notices more." }
      } },
    { id: "db", label: "DB primary down", killNode: "db", hitRatio: 0.9,
      note: "Postgres primary has crashed. Cached keys still work; misses fail.",
      fix: "Fix: promote a replica (automated failover takes seconds to a minute), serve the stale cached value with a 'data as of' label while the DB is down, and set a query timeout well under the user's patience.",
      patch: {
        8: { type: "fail", ms: 2000, info: "Connection timed out after 2000 ms", caption: "The API server tries Postgres. Nothing answers for 2 seconds.",
             why: "A timeout that is too long ties up a server thread for each waiting request. Threads run out, and healthy requests queue too.",
             decode: failDecode("ERROR db query failed host=10.0.4.7 err=\"dial tcp: i/o timeout\" after=2000ms req_id=7f3c…", "Error", "dial tcp: i/o timeout", "The primary is down. Without a replica, no fresh data can be read.") },
        9: { type: "fail", ms: 0, info: "No rows", caption: "No data comes back.", why: "There is nothing to cache and nothing to show." },
        10: null,
        11: { type: "fail", info: "503 Service Unavailable", caption: "The API server returns 503 to the load balancer.", why: "An honest error is better than a hang. The tile can show 'temporarily unavailable'." },
        12: { type: "fail", info: "Tile shows error, total ≈ 2.1 s", caption: "Analyst 1 waits about 2.1 seconds and sees an error.", why: "Fails slowly and then fails. A 300 ms DB timeout would at least fail fast." }
      } },
    { id: "slow", label: "Far-away user", killNode: null, hitRatio: 0.9,
      note: "Same request from São Paulo: round trip 150 ms instead of 30 ms.",
      fix: "Fix: cut round trips (connection reuse, HTTP/2, fewer calls per page) and move the edge closer (CDN, TLS termination at the edge, or a second region). Server speed cannot fix distance.",
      patch: {
        3: { ms: 300, info: "TCP + TLS 1.3 handshake (RTT 150 ms)", caption: "The handshake now costs two 150 ms round trips: 300 ms.", why: "Distance multiplies every round trip. Light in fibre covers ~200 km per ms." },
        4: { ms: 75, caption: "The request takes 75 ms just to arrive." },
        12: { ms: 75, info: "Tile rendered, total ≈ 562 ms", caption: "Total about 562 ms. Server time is still 89 ms; the rest is distance.", why: "The server did not get slower. The user got further away." },
        13: { ms: 75 },
        16: { ms: 75, info: "200 OK, total ≈ 153 ms", caption: "Even the cache hit takes about 153 ms.", why: "One 150 ms round trip is the floor. Only an edge closer to the user lowers it." }
      } },
    { id: "ai", label: "AI summary tile (LLM call)", killNode: null,
      note: "The tile now also asks an LLM to write two sentences about the revenue trend. Same data path, plus one call to a hosted model.",
      fix: "Fix: treat the LLM like any slow, costly, rate-limited dependency. Stream the answer so text appears in ~0.5 s, cache the summary with the data (same key, same TTL), set a timeout with a fallback (smaller model, second provider, or the chart with no summary), and better still generate summaries in batch after the nightly load. Put a gateway in front for auth, quotas and cost tracking, and guardrails on what goes in and out. Module 9 builds this properly.",
      patch: {
        9: [{ n: 9, from: "db", to: "app", type: "resp", ms: 1, info: "30 rows, 1.9 KB", caption: "Postgres returns 30 rows, one per day.", why: "The numbers are ready. Now the summary.", tip: "Small result: 30 numbers." },
            { n: "9b", from: "app", to: "llm", type: "req", ms: 500, info: "POST /v1/chat · 30 rows + prompt ≈ 900 tokens in", caption: "The API server sends the 30 numbers and an instruction to the LLM: summarise the trend in two sentences.",
              why: "Before writing a word, the model reads every input token. This wait is the time to first token, about half a second here.", tip: "Ask the model for a summary.",
              decode: { parts: [{ name: "Request", share: 60, fields: [
                { k: "Model", v: "a small, fast model", note: "Bigger models write better summaries but are slower and cost more per token. A router can pick per request.", example: true },
                { k: "Input", v: "≈ 900 tokens", note: "System prompt, the 30 rows as text, and the instruction. Tokens, not bytes, drive cost and time.", example: true },
                { k: "max_tokens", v: "80", note: "Caps the answer length, which caps the time spent writing.", example: true } ] },
                { name: "Limits", share: 40, fields: [
                { k: "Provider quota", v: "20 calls/s", note: "A hard cap set by the provider or your contract. Above it you get 429 errors, not slow answers.", example: true },
                { k: "Timeout", v: "4 s", note: "If the model is slow, show the chart without the summary rather than freezing the tile.", example: true } ] }],
                raw: "POST https://llm.example.com/v1/chat\n{\n  \"model\": \"small-fast\",\n  \"max_tokens\": 80,\n  \"stream\": true,\n  \"messages\": [\n    {\"role\": \"system\", \"content\": \"You write two-sentence revenue summaries. Use only the numbers given.\"},\n    {\"role\": \"user\", \"content\": \"EMEA daily revenue, last 30 days: 2026-10-21 412870.50, ...\"}\n  ]\n}" } },
            { n: "9c", from: "llm", to: "app", type: "resp", ms: 1900, info: "≈ 60 tokens out, streamed", caption: "The model writes about 60 tokens at roughly 30 a second: about 1.9 s more.",
              why: "Output is generated one token at a time, so long answers are slow answers. Streaming does not make it faster, it makes it feel faster.", tip: "The summary comes back, token by token.",
              decode: { parts: [{ name: "Response", share: 60, fields: [
                { k: "Output", v: "≈ 60 tokens", note: "Two sentences. Output tokens usually cost several times more than input tokens.", example: true },
                { k: "Time to first token", v: "≈ 0.5 s", note: "What the user feels when you stream.", example: true } ] },
                { name: "Cost", share: 40, fields: [
                { k: "Per call", v: "a fraction of a cent", note: "Tiny per call, real at scale: 100,000 tile views a day adds up. Cache it.", example: true } ] }],
                raw: "data: {\"delta\": \"EMEA revenue rose 6% over\"}\ndata: {\"delta\": \" the last 30 days, led by\"}\n...\ndata: [DONE]\nusage: input_tokens=912 output_tokens=58" } }],
        10: { type: "write", info: "SET rev:emea:30d (rows + summary) EX 300", caption: "The API server caches the rows and the summary together, for 5 minutes.", why: "The LLM call is now the most expensive step by far. Caching it is the single biggest win." },
        12: { info: "Tile rendered, total ≈ 2.6 s", caption: "The tile appears after about 2.6 seconds, and 2.4 of that is the model.", why: "One LLM call outweighs DNS, handshakes and the database together. With streaming, words start after about 0.7 s." },
        16: { info: "200 OK, total ≈ 33 ms", caption: "Analyst 2 gets the numbers and the summary from Redis in about 33 ms.", why: "An exact-match cache works because the question is identical. Module 9 adds a semantic cache for questions that are only similar." }
      } }
  ];
})();
